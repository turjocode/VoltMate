import ProviderProfile from "../models/ProviderProfile";
import ChargingPort from "../models/ChargingPort";

interface CreateChargingPortInput {
  name: string;
  connectors: ("USB-C" | "Lightning" | "Micro-USB" | "USB-A" | "Wireless")[];
  supportedDevices: ("phone" | "laptop" | "tablet" | "smartwatch" | "power-bank")[];
  powerOutput: number;
  pricePerHour: number;
}

export const createChargingPort = async (
  userId: string,
  data: CreateChargingPortInput
) => {
  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) {
    throw new Error("Provider profile not found");
  }

  if (profile.verificationStatus !== "approved") {
    throw new Error("Your provider profile must be approved before adding charging ports");
  }

  const port = await ChargingPort.create({
    provider: profile._id,
    ...data,
  });

  return port;
};

export const getProviderChargingPorts = async (userId: string) => {
  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) {
    throw new Error("Provider profile not found");
  }

  return ChargingPort.find({ provider: profile._id }).sort({
    createdAt: -1,
  });
};

export const updateChargingPort = async (
  userId: string,
  portId: string,
  data: Partial<CreateChargingPortInput> & {
    isAvailable?: boolean;
  }
) => {
  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) {
    throw new Error("Provider profile not found");
  }

  const port = await ChargingPort.findOneAndUpdate(
    {
      _id: portId,
      provider: profile._id,
    },
    { $set: data },
    { new: true, runValidators: true }
  );

  if (!port) {
    throw new Error("Charging port not found");
  }

  return port;
};

export const deleteChargingPort = async (
  userId: string,
  portId: string
) => {
  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) {
    throw new Error("Provider profile not found");
  }

  const port = await ChargingPort.findOneAndDelete({
    _id: portId,
    provider: profile._id,
  });

  if (!port) {
    throw new Error("Charging port not found");
  }

  return port;
};