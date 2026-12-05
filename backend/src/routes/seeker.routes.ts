import { Router } from "express";
import { getAvailableProviders, getPublicProviderProfileDetails, } from "../controllers/seeker.controller";
import { authMiddleware, requireRole,} from "../middleware/auth.middleware";
import { createBooking, getMyBookings, getSeekerDashboard, cancelMyBooking, payForBooking, } from "../controllers/booking.controller";

const router = Router();

router.get(
  "/providers",
  authMiddleware,
  requireRole("seeker", "provider"),
  getAvailableProviders
);

router.get(
  "/providers/:providerId",
  authMiddleware,
  requireRole("seeker", "provider"),
  getPublicProviderProfileDetails
);

router.post(
  "/bookings",
  authMiddleware,
  requireRole("seeker", "provider"),
  createBooking
);

router.get(
  "/dashboard",
  authMiddleware,
  requireRole("seeker", "provider"),
  getSeekerDashboard
);

router.get(
  "/bookings",
  authMiddleware,
  requireRole("seeker", "provider"),
  getMyBookings
);

router.patch(
  "/bookings/:bookingId/cancel",
  authMiddleware,
  requireRole("seeker", "provider"),
  cancelMyBooking
);

router.patch(
  "/bookings/:bookingId/pay",
  authMiddleware,
  requireRole("seeker", "provider"),
  payForBooking
);

export default router;