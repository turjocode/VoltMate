import mongoose, { Document, Schema } from "mongoose";

export interface IProviderProfile extends Document {
  user: mongoose.Types.ObjectId;
  description: string;
  address: string;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  serviceRadius: number;
  verificationStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
}

const providerProfileSchema = new Schema<IProviderProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (value: number[]) =>
            value.length === 2 &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90,
          message: "Invalid geographic coordinates",
        },
      },
    },
    serviceRadius: {
      type: Number,
      min: 0,
      default: 5,
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

providerProfileSchema.index({ location: "2dsphere" });

const ProviderProfile = mongoose.model<IProviderProfile>(
  "ProviderProfile",
  providerProfileSchema
);

export default ProviderProfile;