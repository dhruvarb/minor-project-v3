import { Router } from "express";
import {
  createBooking,
  listBookings,
  listSlots,
} from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/slots", listSlots);
router.use(requireAuth(["user"]));
router.get("/bookings", listBookings);
router.post("/bookings", createBooking);

export default router;
