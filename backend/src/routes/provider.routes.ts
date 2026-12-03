import { Router } from "express";
import { becomeProvider, updateProviderProfileDetails,} from "../controllers/provider.controller";
import { authMiddleware, requireRole } from "../middleware/auth.middleware";
import { getDashboardOverview } from "../controllers/provider-dashboard.controller";
import { createPort, getPorts, updatePort, deletePort,} from "../controllers/charging-port.controller";
import { updateAvailability } from "../controllers/provider-availability.controller";
import { getBookings, changeBookingStatus,} from "../controllers/booking.controller";

const router = Router();

router.post("/become-provider", authMiddleware, becomeProvider);
router.patch( "/profile", authMiddleware, requireRole("provider"), updateProviderProfileDetails);
router.get( "/dashboard", authMiddleware, requireRole("provider"), getDashboardOverview);
router.patch( "/availability", authMiddleware, requireRole("provider"), updateAvailability);
router.get( "/bookings", authMiddleware, requireRole("provider"), getBookings);
router.patch( "/bookings/:bookingId/status", authMiddleware, requireRole("provider"), changeBookingStatus);
router.post("/ports", authMiddleware, requireRole("provider"), createPort);
router.get("/ports", authMiddleware, requireRole("provider"), getPorts);
router.patch( "/ports/:portId", authMiddleware, requireRole("provider"), updatePort);
router.delete( "/ports/:portId", authMiddleware, requireRole("provider"), deletePort);

export default router;