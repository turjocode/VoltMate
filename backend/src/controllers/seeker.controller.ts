import { Request, Response } from "express";
import { findAvailableProviders } from "../services/seeker.service";

export const getAvailableProviders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const providers = await findAvailableProviders();

    res.status(200).json({
      success: true,
      data: providers,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load available providers";

    res.status(500).json({
      success: false,
      message,
    });
  }
};