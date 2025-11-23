import { Router } from "express";
import {
  getAnalytics,
  getParkingLots,
  upsertParkingLot,
} from "../controllers/adminController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth(["admin"]));

router.get("/parking-lots", getParkingLots);
router.post("/parking-lots", upsertParkingLot);
router.get("/analytics/overview", getAnalytics);

export default router;
