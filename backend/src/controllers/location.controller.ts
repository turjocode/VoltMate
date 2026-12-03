import { Request, Response } from "express";
import {
  searchAddress,
  reverseAddress,
} from "../services/location.service";

export const searchLocation = async (req: Request, res: Response) => {
  try {
    const query = String(req.query.q || "").trim();

    if (query.length < 3 || query.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Search query must be between 3 and 200 characters.",
      });
    }

    const results = await searchAddress(query);

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Location search error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to search for this location. Please try again.",
    });
  }
};

export const reverseGeocode = async (req: Request, res: Response) => {
  try {
    const latitude = Number(req.query.latitude);
    const longitude = Number(req.query.longitude);

    if (
      req.query.latitude === undefined ||
      req.query.longitude === undefined ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required.",
      });
    }

    const result = await reverseAddress(latitude, longitude);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Reverse geocoding error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to identify this address. Please enter it manually.",
    });
  }
};