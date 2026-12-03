import { Request, Response } from "express";
import { findAvailableProviders, getPublicProviderProfile } from "../services/seeker.service";

export const getAvailableProviders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { latitude, longitude, radiusKm } = req.query;

    const hasLocationParams =
      latitude !== undefined ||
      longitude !== undefined ||
      radiusKm !== undefined;

    let searchLocation:
      | { latitude: number; longitude: number; radiusKm: number }
      | undefined;

    if (hasLocationParams) {
      if (
        typeof latitude !== "string" ||
        typeof longitude !== "string" ||
        typeof radiusKm !== "string"
      ) {
        res.status(400).json({
          success: false,
          message: "Latitude, longitude, and radius are required together.",
        });
        return;
      }

      const parsedLatitude = Number(latitude);
      const parsedLongitude = Number(longitude);
      const parsedRadius = Number(radiusKm);

      if (
        !Number.isFinite(parsedLatitude) ||
        !Number.isFinite(parsedLongitude) ||
        !Number.isFinite(parsedRadius) ||
        parsedLatitude < -90 ||
        parsedLatitude > 90 ||
        parsedLongitude < -180 ||
        parsedLongitude > 180 ||
        parsedRadius < 1 ||
        parsedRadius > 100
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid location or search radius.",
        });
        return;
      }

      searchLocation = {
        latitude: parsedLatitude,
        longitude: parsedLongitude,
        radiusKm: parsedRadius,
      };
    }

    const providers = await findAvailableProviders(searchLocation);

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

export const getPublicProviderProfileDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const providerId = req.params.providerId;

    if (typeof providerId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid provider ID.",
      });
    return;
}

    if (!/^[0-9a-fA-F]{24}$/.test(providerId)) {
      res.status(400).json({
        success: false,
        message: "Invalid provider ID.",
      });
      return;
    }

    const provider = await getPublicProviderProfile(providerId);

    res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load provider profile";

    res.status(message === "Provider not found" ? 404 : 500).json({
      success: false,
      message,
    });
  }
};