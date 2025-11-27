import { z } from "zod";
import pool, { query } from "../config/db.js";

const lotSchema = z.object({
  lotId: z.string().uuid().optional(),
  name: z.string().min(3),
  address: z.string().min(3),
  city: z.string().min(2),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  hasEv: z.boolean().default(false),
  totalCapacity: z.number().int().min(0).default(0),
  capacityBreakdown: z.record(z.number().int().min(0)).default({}),
  amenities: z.array(z.string()).default([]),
  pricing: z
    .array(
      z.object({
        vehicleType: z.string(),
        hourly: z.number().nonnegative().nullable().optional(),
        daily: z.number().nonnegative().nullable().optional(),
        monthly: z.number().nonnegative().nullable().optional(),
      })
    )
    .default([]),
});

const lotSelect = `
  SELECT
    pl.*,
    pl.capacity_breakdown AS "capacityBreakdown",
    COALESCE(json_agg(DISTINCT a.label) FILTER (WHERE a.label IS NOT NULL), '[]') AS amenities,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object(
          'vehicleType', sp.vehicle_type,
          'hourly', sp.hourly,
          'daily', sp.daily,
          'monthly', sp.monthly
        )
      ) FILTER (WHERE sp.id IS NOT NULL),
      '[]'
    ) AS pricing
  FROM parking_lots pl
  LEFT JOIN parking_lot_amenities pla ON pla.lot_id = pl.id
  LEFT JOIN amenities a ON a.id = pla.amenity_id
  LEFT JOIN slot_pricing sp ON sp.lot_id = pl.id
  WHERE pl.admin_id = $1
`;

export const getParkingLots = async (req, res, next) => {
  try {
    const { rows } = await query(
      `
        ${lotSelect}
        GROUP BY pl.id
        ORDER BY pl.created_at DESC
      `,
      [req.user.id]
    );
    return res.json({ lots: rows });
  } catch (error) {
    return next(error);
  }
};

export const upsertParkingLot = async (req, res, next) => {
  try {
    console.log("upsertParkingLot called with body:", JSON.stringify(req.body, null, 2));
    console.log("User:", req.user);
    const payload = lotSchema.parse(req.body);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      let lotId = payload.lotId;

      if (lotId) {
        console.log("Updating existing lot:", lotId);
        const { rowCount } = await client.query(
          `UPDATE parking_lots
           SET name = $1, address = $2, city = $3, latitude = $4, longitude = $5, has_ev = $6, total_capacity = $7, capacity_breakdown = $8
           WHERE id = $9 AND admin_id = $10`,
          [
            payload.name,
            payload.address,
            payload.city,
            payload.latitude,
            payload.longitude,
            payload.hasEv,
            payload.totalCapacity,
            payload.capacityBreakdown,
            payload.lotId,
            req.user.id,
          ]
        );
        if (!rowCount) {
          const err = new Error("Parking lot not found");
          err.status = 404;
          throw err;
        }
      } else {
        console.log("Inserting new lot");
        const { rows } = await client.query(
          `INSERT INTO parking_lots
            (admin_id, name, address, city, latitude, longitude, has_ev, total_capacity, capacity_breakdown)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING id`,
          [
            req.user.id,
            payload.name,
            payload.address,
            payload.city,
            payload.latitude,
            payload.longitude,
            payload.hasEv,
            payload.totalCapacity,
            payload.capacityBreakdown,
          ]
        );
        lotId = rows[0].id;
        console.log("New lot created with ID:", lotId);
      }

      if (payload.amenities.length) {
        console.log("Updating amenities");
        await client.query(
          "DELETE FROM parking_lot_amenities WHERE lot_id = $1",
          [lotId]
        );
        for (const label of payload.amenities) {
          const { rows } = await client.query(
            `INSERT INTO amenities (label)
             VALUES ($1)
             ON CONFLICT (label) DO UPDATE SET label = EXCLUDED.label
             RETURNING id`,
            [label]
          );
          await client.query(
            `INSERT INTO parking_lot_amenities (lot_id, amenity_id)
             VALUES ($1, $2)
             ON CONFLICT DO NOTHING`,
            [lotId, rows[0].id]
          );
        }
      }

      if (payload.pricing.length) {
        console.log("Updating pricing");
        for (const price of payload.pricing) {
          await client.query(
            `INSERT INTO slot_pricing (lot_id, vehicle_type, hourly, daily, monthly)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (lot_id, vehicle_type)
             DO UPDATE SET hourly = EXCLUDED.hourly, daily = EXCLUDED.daily, monthly = EXCLUDED.monthly`,
            [
              lotId,
              price.vehicleType,
              price.hourly ?? null,
              price.daily ?? null,
              price.monthly ?? null,
            ]
          );
        }
      }

      await client.query("COMMIT");
      console.log("Transaction committed");

      const { rows } = await client.query(
        `
          ${lotSelect} AND pl.id = $2
          GROUP BY pl.id
        `,
        [req.user.id, lotId]
      );

      return res.status(payload.lotId ? 200 : 201).json({ lot: rows[0] });
    } catch (error) {
      console.error("Error in transaction:", error);
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error in upsertParkingLot:", error);
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ message: "Invalid payload", issues: error.issues });
    }
    return next(error);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const [overviewResult, mixResult] = await Promise.all([
      query(
        `
        SELECT
          COUNT(*) FILTER (WHERE DATE(b.created_at) = CURRENT_DATE) AS vehiclesToday,
          COUNT(*) FILTER (
            WHERE DATE(b.created_at) = CURRENT_DATE AND s.is_ev = TRUE
          ) AS evVehicles,
          ROUND(
            COALESCE(
              AVG(
                CASE WHEN s.is_available = FALSE THEN 1 ELSE 0 END
              ) * 100, 0
            )::numeric, 2
          ) AS avgOccupancy,
          COUNT(*) FILTER (WHERE b.status = 'pending') AS pendingBookings
        FROM bookings b
        RIGHT JOIN parking_slots s ON s.id = b.slot_id
        JOIN parking_lots pl ON pl.id = s.lot_id
        WHERE pl.admin_id = $1
        `,
        [req.user.id]
      ),
      query(
        `
        SELECT s.vehicle_type AS type, COUNT(*)::int AS count
        FROM parking_slots s
        JOIN parking_lots pl ON pl.id = s.lot_id
        WHERE pl.admin_id = $1
        GROUP BY s.vehicle_type
        ORDER BY count DESC
        `,
        [req.user.id]
      ),
    ]);

    return res.json({
      overview: overviewResult.rows[0],
      vehicleMix: mixResult.rows,
    });
  } catch (error) {
    return next(error);
  }
};
