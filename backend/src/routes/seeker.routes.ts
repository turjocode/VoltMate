import { Router } from "express";
import { getAvailableProviders } from "../controllers/seeker.controller";
import { authMiddleware, requireRole,} from "../middleware/auth.middleware";
import { createBooking, getMyBookings,getSeekerDashboard, cancelMyBooking, } from "../controllers/booking.controller";

const router = Router();

router.get(
  "/providers",
  authMiddleware,
  requireRole("seeker"),
  getAvailableProviders
);

router.post(
  "/bookings",
  authMiddleware,
  requireRole("seeker"),
  createBooking
);

router.get(
  "/dashboard",
  authMiddleware,
  requireRole("seeker"),
  getSeekerDashboard
);

router.get(
  "/bookings",
  authMiddleware,
  requireRole("seeker"),
  getMyBookings
);

router.patch(
  "/bookings/:bookingId/cancel",
  authMiddleware,
  requireRole("seeker"),
  cancelMyBooking
);



export default router;