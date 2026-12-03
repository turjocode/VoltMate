import { Request, Response } from "express";
import {
  getUserProfile,
  updateUserProfile,
} from "../services/profile.service";
import { updateProfileSchema } from "../validators/profile.validators";

export const getProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const profile = await getUserProfile(req.user!.userId);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load profile";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Your account is inactive"
          ? 403
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const updateProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message:
        validation.error.issues[0]?.message || "Invalid profile data",
    });
    return;
  }

  if (Object.keys(validation.data).length === 0) {
    res.status(400).json({
      success: false,
      message: "No profile changes provided",
    });
    return;
  }

  try {
    const profile = await updateUserProfile(
      req.user!.userId,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update profile";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Your account is inactive"
          ? 403
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};