import { Request, Response, NextFunction, RequestHandler } from "express";
import { verifyToken } from "../utils/token";
import User from "../models/User";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: "seeker" | "provider" | "admin";
      };
    }
  }
}

export const authMiddleware: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    const user = await User.findById(decoded.userId).select(
      "role isActive"
    );

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Account is inactive or no longer exists",
      });
      return;
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof Error &&
        (error.message.includes("token") ||
         error.message.includes("Token"))) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
      return;
    }

    next(error);
  }
};

export const requireRole = (
  ...allowedRoles: Array<"seeker" | "provider" | "admin">
): RequestHandler => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
      return;
    }

    next();
  };
};