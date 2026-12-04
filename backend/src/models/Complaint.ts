import mongoose, { Document, Schema } from "mongoose";

export type ComplaintCategory =
  | "account"
  | "technical"
  | "booking"
  | "provider_service"
  | "safety"
  | "payment"
  | "other";

export type ComplaintStatus =
  | "pending"
  | "reviewing"
  | "resolved"
  | "dismissed";

export interface IComplaint extends Document {
  user: mongoose.Types.ObjectId;
  category: ComplaintCategory;
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminNote: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const complaintSchema = new Schema<IComplaint>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      enum: [
        "account",
        "technical",
        "booking",
        "provider_service",
        "safety",
        "payment",
        "other",
      ],
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ["pending", "reviewing", "resolved", "dismissed"],
      default: "pending",
    },
    adminNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ user: 1, createdAt: -1 });
complaintSchema.index({ status: 1, createdAt: -1 });

const Complaint = mongoose.model<IComplaint>(
  "Complaint",
  complaintSchema
);

export default Complaint;