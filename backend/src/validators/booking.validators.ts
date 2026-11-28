import { z } from "zod";

export const createBookingSchema = z.object({
  chargingPortId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid charging port ID"),

  device: z.enum([
    "phone",
    "laptop",
    "tablet",
    "smartwatch",
    "power-bank",
  ]),

  requestedStartTime: z.string().datetime(),

  durationHours: z.number().min(0.5).max(24),

  seekerNote: z.string().trim().max(500).optional().default(""),
});