import ProviderProfile from "../models/ProviderProfile";
import ChargingPort from "../models/ChargingPort";
import User from "../models/User";

export const findAvailableProviders = async () => {
  const providers = await ProviderProfile.find({
    verificationStatus: "approved",
    isAvailable: true,
  })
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