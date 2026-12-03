import mongoose, { Document, Schema } from "mongoose";

export type ConnectorType =
  | "USB-C"
  | "Lightning"
  | "Micro-USB"
  | "USB-A"
  | "Wireless";

export type SupportedDevice =
  | "phone"
  | "laptop"
  | "tablet"
  | "smartwatch"
  | "power-bank";

export interface IChargingPort extends Document {
  provider: mongoose.Types.ObjectId;
  name: string;
  connectors: ConnectorType[];
  supportedDevices: SupportedDevice[];
  powerOutput: number;
  pricePerHour: number;
  isAvailable: boolean;
}

const chargingPortSchema = new Schema<IChargingPort>(
  {
    provider: {
      type: Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    connectors: {
      type: [String],
      enum: ["USB-C", "Lightning", "Micro-USB", "USB-A", "Wireless"],
      required: true,
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: "At least one connector is required",
      },
    },
    supportedDevices: {
      type: [String],
      enum: [
        "phone",
        "laptop",
        "tablet",
        "smartwatch",
        "power-bank",
      ],
      required: true,
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: "At least one supported device is required",
      },
    },
    powerOutput: {
      type: Number,
      required: true,
      min: 1,
      max: 500,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

chargingPortSchema.index({ provider: 1, isAvailable: 1 });
chargingPortSchema.index({ connectors: 1 });
chargingPortSchema.index({ supportedDevices: 1 });

const ChargingPort = mongoose.model<IChargingPort>(
  "ChargingPort",
  chargingPortSchema
);

export default ChargingPort;