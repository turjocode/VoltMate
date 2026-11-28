import { Request, Response } from "express";
import { getProviderOverview } from "../services/provider.service";

export const getDashboardOverview = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const overview = await getProviderOverview(req.user!.userId);

    res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load provider dashboard";

    const statusCode =
      message === "User not found" ||
      message === "Provider profile not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Provider access required"
          ? 403
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};