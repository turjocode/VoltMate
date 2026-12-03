import { z } from "zod";

export const createProviderProfileSchema = z.object({
  description: z
    .string()
    .max(1000, "Description cannot exceed 1000 characters")
    .default(""),

  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters")
    .max(300, "Address cannot exceed 300 characters"),

  longitude: z
    .number()
    .min(-180, "Invalid longitude")
    .max(180, "Invalid longitude"),

  latitude: z
    .number()
    .min(-90, "Invalid latitude")
    .max(90, "Invalid latitude"),

  serviceRadius: z
    .number()
    .min(1, "Service radius must be at least 1 km")
    .max(100, "Service radius cannot exceed 100 km")
    .default(5),
});

export const updateProviderProfileSchema = z
  .object({
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters")
      .optional(),

    address: z
      .string()
      .trim()
      .min(5, "Address must be at least 5 characters")
      .max(300, "Address cannot exceed 300 characters")
      .optional(),

    longitude: z
      .number()
      .min(-180, "Invalid longitude")
      .max(180, "Invalid longitude")
      .optional(),

    latitude: z
      .number()
      .min(-90, "Invalid latitude")
      .max(90, "Invalid latitude")
      .optional(),

    serviceRadius: z
      .number()
      .min(1, "Service radius must be at least 1 km")
      .max(100, "Service radius cannot exceed 100 km")
      .optional(),
  })
  .refine(
    (data) =>
      (data.latitude === undefined) ===
      (data.longitude === undefined),
    {
      message: "Latitude and longitude must be provided together",
    }
  );