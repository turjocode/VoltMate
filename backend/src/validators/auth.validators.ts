import { z } from "zod";

// Registration validation
export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),

  email: z.string().email("Invalid email address").toLowerCase(),

  phone: z.string().min(5, "Invalid phone number"),

  password: z.string().min(8, "Password must be at least 8 characters"),

  role: z.enum(["seeker", "provider"]).default("seeker"),
});

// Login validation
export const loginSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),

  password: z.string().min(8, "Password must be at least 8 characters"),
});