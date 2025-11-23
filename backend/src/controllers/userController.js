import { z } from "zod";
import { query } from "../config/db.js";

const slotQuerySchema = z.object({
  vehicle: z.string().default("car"),
  duration: z.enum(["Hourly", "Daily", "Monthly"]).default("Hourly"),
  evOnly: z
    .union([z.boolean(), z.string().transform((value) => value === "true")])
    .optional()
    .default(false),
});

const bookingSchema = z
  .object({
    slotId: z.string().uuid(),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    amount: z.number().nonnegative().optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const listSlots = async (req, res, next) => {
  try {
    const filters = slotQuerySchema.parse(req.query);
    const { rows } = await query(
      `
      SELECT
        pl.id,
        pl.name,
        pl.address,
        pl.latitude,
        pl.longitude,
        pl.has_ev AS "hasEv",
        pl.total_capacity AS "totalCapacity",
        COALESCE(json_agg(DISTINCT a.label) FILTER (WHERE a.label IS NOT NULL), '[]') AS amenities,
        jsonb_build_object(
          'hourly', sp.hourly,
          'daily', sp.daily,
          'monthly', sp.monthly
        ) AS pricing,
        COUNT(s.*) FILTER (WHERE s.is_available) AS "availableSlots"
      FROM parking_lots pl
      LEFT JOIN parking_lot_amenities pla ON pla.lot_id = pl.id
      LEFT JOIN amenities a ON a.id = pla.amenity_id
      LEFT JOIN slot_pricing sp ON sp.lot_id = pl.id AND sp.vehicle_type = $1
      LEFT JOIN parking_slots s ON s.lot_id = pl.id AND s.vehicle_type = $1
      WHERE ($2::boolean IS FALSE OR pl.has_ev = TRUE)
      GROUP BY pl.id, sp.hourly, sp.daily, sp.monthly
      ORDER BY (CASE WHEN pl.has_ev THEN 0 ELSE 1 END), "availableSlots" DESC
      `,
      [filters.vehicle, filters.evOnly]
    );
    return res.json({ slots: rows });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ message: "Invalid filters", issues: error.issues });
    }
    return next(error);
  }
};

export const createBooking = async (req, res, next) => {
  try {
    const payload = bookingSchema.parse(req.body);
    const slot = await query("SELECT id FROM parking_slots WHERE id = $1", [
      payload.slotId,
    ]);
    if (!slot.rowCount) {
      return res.status(404).json({ message: "Slot not found" });
    }

    const overlap = await query(
      `
      SELECT 1 FROM bookings
      WHERE slot_id = $1
        AND tstzrange(start_time, end_time, '[)') && tstzrange($2, $3, '[)')
        AND status IN ('pending', 'confirmed')
      `,
      [
        payload.slotId,
        payload.startTime.toISOString(),
        payload.endTime.toISOString(),
      ]
    );

    if (overlap.rowCount) {
      return res
        .status(409)
        .json({ message: "Slot already booked for that window" });
    }

    const { rows } = await query(
      `
      INSERT INTO bookings (slot_id, user_id, start_time, end_time, amount_paid, status)
      VALUES ($1, $2, $3, $4, $5, 'confirmed')
      RETURNING *
      `,
      [
        payload.slotId,
        req.user.id,
        payload.startTime.toISOString(),
        payload.endTime.toISOString(),
        payload.amount ?? null,
      ]
    );

    return res.status(201).json({ booking: rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ message: "Invalid payload", issues: error.issues });
    }
    return next(error);
  }
};

export const listBookings = async (req, res, next) => {
  try {
    const { rows } = await query(
      `
      SELECT
        b.*,
        pl.name AS lot_name,
        pl.address,
        s.vehicle_type,
        s.is_ev
      FROM bookings b
      JOIN parking_slots s ON s.id = b.slot_id
      JOIN parking_lots pl ON pl.id = s.lot_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
      `,
      [req.user.id]
    );
    return res.json({ bookings: rows });
  } catch (error) {
    return next(error);
  }
};
