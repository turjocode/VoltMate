import mongoose, { Document, Schema } from "mongoose";

export type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export type BookingDevice =
  | "phone"
  | "laptop"
  | "tablet"
  | "smartwatch"
  | "power-bank";

export type PaymentStatus = "unpaid" | "simulated_paid";

export type PaymentMethod = "bkash" | "nagad" | "card";
export interface IBooking extends Document {
  seeker: mongoose.Types.ObjectId;
  provider: mongoose.Types.ObjectId;
  chargingPort: mongoose.Types.ObjectId;
  device: BookingDevice;
  requestedStartTime: Date;
  durationHours: number;
  estimatedCost: number;
  status: BookingStatus;
  seekerNote: string;
  providerNote: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paidAt: Date | null;
}

const bookingSchema = new Schema<IBooking>(
  {
    seeker: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    provider: {
      type: Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
    },
    chargingPort: {
      type: Schema.Types.ObjectId,
      ref: "ChargingPort",
      required: true,
    },
    device: {
      type: String,
      enum: ["phone", "laptop", "tablet", "smartwatch", "power-bank"],
      required: true,
    },
    requestedStartTime: {
      type: Date,
      required: true,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0.5,
      max: 24,
    },
    estimatedCost: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "simulated_paid"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["bkash", "nagad", "card", null],
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    seekerNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    providerNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ seeker: 1, createdAt: -1 });
bookingSchema.index({ provider: 1, status: 1, requestedStartTime: 1 });
bookingSchema.index({ chargingPort: 1, requestedStartTime: 1 });

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking;