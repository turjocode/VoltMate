import { Request, Response } from "express";
import { updateProviderAvailability } from "../services/provider.service";

export const updateAvailability = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { isAvailable } = req.body;

  if (typeof isAvailable !== "boolean") {
    res.status(400).json({
      success: false,
      message: "isAvailable must be a boolean",
    });
    return;
  }

  try {
    const result = await updateProviderAvailability(
      req.user!.userId,
      isAvailable
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update availability";

    const statusCode =
      message === "User not found" || message === "Provider profile not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Provider access required"
          ? 403
          : 500;

    res.status(statusCode).json({ success: false, message });
  }
};