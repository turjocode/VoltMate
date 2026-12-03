import mongoose from "mongoose";
import User from "../models/User";
import ProviderProfile from "../models/ProviderProfile";
import { generateToken } from "../utils/token";
import Booking from "../models/Booking";
import ChargingPort from "../models/ChargingPort";

interface CreateProviderProfileInput {
  userId: string;
  description: string;
  address: string;
  longitude: number;
  latitude: number;
  serviceRadius?: number;
}

export const createProviderProfile = async (
  data: CreateProviderProfileInput
) => {
  const session = await mongoose.startSession();

  try {
    let result: {
      userId: string;
      role: string;
      providerProfile: unknown;
    } | null = null;

    await session.withTransaction(async () => {
      const user = await User.findById(data.userId).session(session);

      if (!user) {
        throw new Error("User not found");
      }

      if (!user.isActive) {
        throw new Error("Your account is inactive");
      }

      if (user.role !== "seeker") {
        throw new Error("Only seekers can become providers");
      }

      const existingProfile = await ProviderProfile.findOne({
        user: user._id,
      }).session(session);

      if (existingProfile) {
        throw new Error("Provider profile already exists");
      }

      const [profile] = await ProviderProfile.create(
        [
          {
            user: user._id,
            description: data.description,
            address: data.address,
            location: {
              type: "Point",
              coordinates: [data.longitude, data.latitude],
            },
            serviceRadius: data.serviceRadius ?? 5,
          },
        ],
        { session }
      );

      user.role = "provider";
      await user.save({ session });

      result = {
        userId: user._id.toString(),
        role: user.role,
        providerProfile: profile,
      };
    });

    if (!result) {
      throw new Error("Failed to create provider profile");
    }
    const completedResult = result as {
  userId: string;
  role: string;
  providerProfile: unknown;
};

const token = generateToken(completedResult.userId, "provider");

return {
  userId: completedResult.userId,
  role: completedResult.role,
  providerProfile: completedResult.providerProfile,
  token,
};

  } finally {
    await session.endSession();
  }
};

export const updateProviderProfile = async (
  userId: string,
  data: {
    description?: string;
    address?: string;
    longitude?: number;
    latitude?: number;
    serviceRadius?: number;
  }
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (user.role !== "provider") {
    throw new Error("Provider access required");
  }

  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) throw new Error("Provider profile not found");

  if (data.description !== undefined) {
    profile.description = data.description;
  }

  if (data.address !== undefined) {
    profile.address = data.address;
  }

  if (
    data.longitude !== undefined &&
    data.latitude !== undefined
  ) {
    profile.location = {
      type: "Point",
      coordinates: [data.longitude, data.latitude],
    };
  }

  if (data.serviceRadius !== undefined) {
    profile.serviceRadius = data.serviceRadius;
  }

  await profile.save();

  return profile;
};

export const getProviderOverview = async (userId: string) => {
  const user = await User.findById(userId).select(
    "name email phone role isVerified isActive"
  );

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.isActive) {
    throw new Error("Your account is inactive");
  }

  if (user.role !== "provider") {
    throw new Error("Provider access required");
  }

  const profile = await ProviderProfile.findOne({ user: user._id });

  if (!profile) {
    throw new Error("Provider profile not found");
  }

  const providerId = profile._id;

  const [
    totalPorts,
    availablePorts,
    totalBookings,
    pendingBookings,
    acceptedBookings,
    completedBookings,
  ] = await Promise.all([
    ChargingPort.countDocuments({ provider: providerId }),
    ChargingPort.countDocuments({
      provider: providerId,
      isAvailable: true,
    }),
    Booking.countDocuments({ provider: providerId }),
    Booking.countDocuments({ provider: providerId, status: "pending" }),
    Booking.countDocuments({ provider: providerId, status: "accepted" }),
    Booking.countDocuments({ provider: providerId, status: "completed" }),
  ]);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    profile: {
      description: profile.description,
      address: profile.address,
      serviceRadius: profile.serviceRadius,
      verificationStatus: profile.verificationStatus,
      isAvailable: profile.isAvailable,
    },
    statistics: {
      totalPorts,
      availablePorts,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      completedBookings,
    },
  };
};

export const updateProviderAvailability = async (
  userId: string,
  isAvailable: boolean
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (user.role !== "provider") throw new Error("Provider access required");

  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) throw new Error("Provider profile not found");

  profile.isAvailable = isAvailable;
  await profile.save();

  return {
    isAvailable: profile.isAvailable,
  };
};