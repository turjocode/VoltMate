import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters")
    .optional(),

  phone: z
    .string()
    .trim()
    .min(5, "Invalid phone number")
    .max(20, "Phone number is too long")
    .optional(),

  profileImage: z
    .union([
        z.url("Invalid profile image URL"),
        z.literal(""),
    ])
    .optional(),

  bio: z
    .string()
    .trim()
    .max(500, "Bio cannot exceed 500 characters")
    .optional(),

  city: z
    .string()
    .trim()
    .max(100, "City cannot exceed 100 characters")
    .optional(),
});