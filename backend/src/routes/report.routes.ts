import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/auth.middleware";
import {
  createReport,
  getMyReports,
} from "../controllers/submission.controller";

const router = Router();

router.use(authMiddleware, requireRole("seeker", "provider"));

router.post("/", createReport);
router.get("/my", getMyReports);

export default router;