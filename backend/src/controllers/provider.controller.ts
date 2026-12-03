import { Request, Response } from "express";
import { createProviderProfile, updateProviderProfile, } from "../services/provider.service";
import { createProviderProfileSchema, updateProviderProfileSchema,} from "../validators/provider.validators";


export const becomeProvider = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = createProviderProfileSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid provider profile information",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const result = await createProviderProfile({
      userId: req.user!.userId,
      ...validation.data,
    });

    res.status(201).json({
      success: true,
      message: "Provider profile created successfully",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create provider profile";

    const statusCode =
      message === "User not found" ? 404 :
      message === "Your account is inactive" ? 403 :
      message === "Only seekers can become providers" ||
      message === "Provider profile already exists" ? 409 : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const updateProviderProfileDetails = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = updateProviderProfileSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid provider profile information",
      errors: validation.error.flatten().fieldErrors,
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
    const profile = await updateProviderProfile(
      req.user!.userId,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: "Provider profile updated successfully",
      data: profile,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update provider profile";

    const statusCode =
      message === "User not found" || message === "Provider profile not found"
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