import User from "../models/User";
import UserProfile from "../models/UserProfile";
import ProviderProfile from "../models/ProviderProfile";

export const getUserProfile = async (userId: string) => {
  const user = await User.findById(userId).select(
    "name email phone role isVerified isActive"
  );

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.isActive) {
    throw new Error("Your account is inactive");
  }

  const profile = await UserProfile.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  const providerProfile =
  user.role === "provider"
    ? await ProviderProfile.findOne({ user: userId })
    : null;

  return {
    user,
    profile,
    providerProfile,
  };
};

export const updateUserProfile = async (
  userId: string,
  data: {
    name?: string;
    phone?: string;
    profileImage?: string;
    bio?: string;
    city?: string;
  }
) => {
  const userUpdates: Record<string, string> = {};
  const profileUpdates: Record<string, string> = {};

  if (data.name !== undefined) {
    userUpdates.name = data.name;
  }

  if (data.phone !== undefined) {
    userUpdates.phone = data.phone;
  }

  if (data.profileImage !== undefined) {
    profileUpdates.profileImage = data.profileImage;
  }

  if (data.bio !== undefined) {
    profileUpdates.bio = data.bio;
  }

  if (data.city !== undefined) {
    profileUpdates.city = data.city;
  }

  const user = await User.findById(userId).select(
    "name email phone role isVerified isActive"
  );

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.isActive) {
    throw new Error("Your account is inactive");
  }

  if (Object.keys(userUpdates).length > 0) {
    await User.findByIdAndUpdate(userId, userUpdates, {
      new: true,
      runValidators: true,
    });
  }

  const profile = await UserProfile.findOneAndUpdate(
    { user: userId },
    {
      $set: profileUpdates,
      $setOnInsert: { user: userId },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  const updatedUser = await User.findById(userId).select(
    "name email phone role isVerified isActive"
  );

  const providerProfile =
  updatedUser?.role === "provider"
    ? await ProviderProfile.findOne({ user: userId })
    : null;

  return {
    user: updatedUser,
    profile,
  providerProfile,
  };
};