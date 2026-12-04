import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth.middleware";
import {
  createComplaint,
  getMyComplaints,
} from "../controllers/submission.controller";

const router = Router();

router.use(authMiddleware, requireRole("seeker", "provider"));

router.post("/", createComplaint);
router.get("/my", getMyComplaints);

export default router;