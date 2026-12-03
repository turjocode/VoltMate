import ProviderProfile from "../models/ProviderProfile";
import ChargingPort from "../models/ChargingPort";
import User from "../models/User";
import UserProfile from "../models/UserProfile";

interface SearchLocation {
  latitude: number;
  longitude: number;
  radiusKm: number;
}

export const findAvailableProviders = async (
  searchLocation?: SearchLocation
) => {
  const providerQuery: Record<string, unknown> = {
    verificationStatus: "approved",
    isAvailable: true,
  };

  if (searchLocation) {
    providerQuery.location = {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [
            searchLocation.longitude,
            searchLocation.latitude,
          ],
        },
        $maxDistance: searchLocation.radiusKm * 1000,
      },
    };
  }

  const providers = await ProviderProfile.find(providerQuery)
    .populate({
      path: "user",
      model: User,
      select: "name email phone",
      match: { isActive: true, role: "provider" },
    })
    .lean();

  const availableProviders = providers.filter(
    (provider) => provider.user !== null
  );

  const results = await Promise.all(
    availableProviders.map(async (provider) => {
      const ports = await ChargingPort.find({
        provider: provider._id,
        isAvailable: true,
      }).lean();

      return {
        ...provider,
        ports,
      };
    })
  );

  return results.filter((provider) => provider.ports.length > 0);
};

export const getPublicProviderProfile = async (providerId: string) => {
  const provider = await ProviderProfile.findOne({
    _id: providerId,
    verificationStatus: "approved",
    isAvailable: true,
  })
    .populate({
      path: "user",
      model: User,
      select: "name",
      match: { isActive: true, role: "provider" },
    })
    .lean();

  if (!provider || !provider.user) {
    throw new Error("Provider not found");
  }

  const providerUser = provider.user as unknown as {
  _id: string;
  name: string;
  };

  const [profile, ports] = await Promise.all([
    UserProfile.findOne({ user: providerUser._id }).lean(),

    ChargingPort.find({
      provider: provider._id,
      isAvailable: true,
    }).lean(),
  ]);

  if (ports.length === 0) {
    throw new Error("Provider not found");
  }

  return {
    provider: {
      _id: provider._id,
      name: providerUser.name,
      profileImage: profile?.profileImage || "",
      bio: profile?.bio || "",
      city: profile?.city || "",
      description: provider.description,
      address: provider.address,
      location: provider.location,
      serviceRadius: provider.serviceRadius,
      verificationStatus: provider.verificationStatus,
      isAvailable: provider.isAvailable,
    },
    ports,
  };
};