import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { register, login, getCurrentUser } from "../controllers/auth.controller";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authMiddleware, getCurrentUser);

export default router;