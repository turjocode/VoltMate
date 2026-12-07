import { Request, Response } from "express";
import { registerSchema, loginSchema } from "../validators/auth.validators";
import { registerUser, loginUser } from "../services/auth.service";
import User from "../models/User";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    if (req.body.agreedToTerms !== true) {
      res.status(400).json({
        success: false,
        message: "You must agree to the Terms & Conditions to create an account.",
      });
      return;
    }

    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid registration data",
        errors: validation.error.issues,
      });
      return;
    }

    const result = await registerUser(validation.data);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    res.status(message === "Email is already registered" ? 409 : 500).json({
      success: false,
      message,
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid login data",
        errors: validation.error.issues,
      });
      return;
    }

    const result = await loginUser(validation.data);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Login failed";

    const statusCode =
      message === "Your account is inactive" ? 403 : 401;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId);

    if (!user || !user.isActive) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve user profile",
    });
  }
};