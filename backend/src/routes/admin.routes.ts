import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth.middleware";

import {
  getAdminDashboard,
  getAdminUsers,
  getAdminUserDetails,
  updateAdminUserStatus,
  getAdminProviders,
  updateAdminProviderVerification,
  getAdminProviderVerificationHistory,
  getAdminBookings,
  getAdminBookingDetails,
} from "../controllers/admin.controller";

const router = Router();

router.use(authMiddleware, requireRole("admin"));

router.get("/dashboard", getAdminDashboard);

router.get("/users", getAdminUsers);
router.get("/users/:userId", getAdminUserDetails);
router.patch("/users/:userId/status", updateAdminUserStatus);
router.get("/providers", getAdminProviders);
router.patch("/providers/:providerId/verification", updateAdminProviderVerification);
router.get("/providers/:providerId/verification-history", getAdminProviderVerificationHistory);
router.get("/bookings", getAdminBookings);
router.get("/bookings/:bookingId", getAdminBookingDetails);

export default router;