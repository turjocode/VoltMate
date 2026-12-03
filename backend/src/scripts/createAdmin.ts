import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/database";
import User from "../models/User";
import { hashPassword } from "../utils/password";

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const phone = process.env.ADMIN_PHONE?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !phone || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, and ADMIN_PASSWORD must be set"
    );
  }

  if (password.length < 8) {
    throw new Error("Admin password must be at least 8 characters");
  }

  await connectDB();

  // Ensure the unique admin index exists before creating an account.
  await User.createIndexes();

  const existingAdmin = await User.findOne({ role: "admin" });

  if (existingAdmin) {
    throw new Error("An admin account already exists. Creation blocked.");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("This email is already registered to another account.");
  }

  const passwordHash = await hashPassword(password);

  const admin = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: "admin",
    isActive: true,
  });

  console.log(`Admin account created successfully: ${admin.email}`);
};

createAdmin()
  .catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });