import { Request, Response } from "express";
import {
  createChargingPort,
  getProviderChargingPorts,
  updateChargingPort,
  deleteChargingPort,
} from "../services/charging-port.service";

import {
  createChargingPortSchema,
  updateChargingPortSchema,
} from "../validators/charging-port.validators";

export const createPort = async (req: Request, res: Response): Promise<void> => {
  const validation = createChargingPortSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid charging port information",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const port = await createChargingPort(req.user!.userId, validation.data);

    res.status(201).json({
      success: true,
      data: port,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const getPorts = async (req: Request, res: Response): Promise<void> => {
  try {
    const ports = await getProviderChargingPorts(req.user!.userId);

    res.status(200).json({
      success: true,
      data: ports,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const updatePort = async (req: Request, res: Response): Promise<void> => {
  const validation = updateChargingPortSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid charging port information",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const port = await updateChargingPort(
      req.user!.userId,
      req.params.portId as string,
      validation.data
    );

    res.status(200).json({
      success: true,
      data: port,
    });
  } catch (error) {
    handleError(res, error);
  }
};

export const deletePort = async (req: Request, res: Response): Promise<void> => {
  try {
    await deleteChargingPort(
      req.user!.userId,
      req.params.portId as string
    );

    res.status(200).json({
      success: true,
      message: "Charging port deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};

const handleError = (res: Response, error: unknown): void => {
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  const statusCode =
    message === "Provider profile not found" ||
    message === "Charging port not found"
      ? 404
      : message.includes("approved before adding")
        ? 403
        : 500;

  res.status(statusCode).json({
    success: false,
    message,
  });
};