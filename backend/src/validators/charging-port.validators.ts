import { z } from "zod";

export const createChargingPortSchema = z.object({
  name: z.string().trim().min(2).max(100),

  connectors: z.array(
    z.enum(["USB-C", "Lightning", "Micro-USB", "USB-A", "Wireless"])
  ).min(1),

  supportedDevices: z.array(
    z.enum(["phone", "laptop", "tablet", "smartwatch", "power-bank"])
  ).min(1),

  powerOutput: z.number().min(1).max(500),

  pricePerHour: z.number().min(0),
});

export const updateChargingPortSchema = createChargingPortSchema.partial().extend({
  isAvailable: z.boolean().optional(),
});