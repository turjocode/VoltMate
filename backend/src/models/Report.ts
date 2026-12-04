import mongoose, { Document, Schema } from "mongoose";

export type ReportReason =
  | "harassment"
  | "fraud_suspicion"
  | "unsafe_behavior"
  | "inappropriate_behavior"
  | "fake_profile"
  | "booking_issue"
  | "other";

export type ReportStatus =
  | "pending"
  | "reviewing"
  | "resolved"
  | "dismissed";

export interface IReport extends Document {
  reporter: mongoose.Types.ObjectId;
  reportedUser?: mongoose.Types.ObjectId;
  booking?: mongoose.Types.ObjectId;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  adminNote: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reportedUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
    },

    reason: {
      type: String,
      enum: [
        "harassment",
        "fraud_suspicion",
        "unsafe_behavior",
        "inappropriate_behavior",
        "fake_profile",
        "booking_issue",
        "other",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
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

reportSchema.pre("validate", function () {
  if (!this.reportedUser && !this.booking) {
    this.invalidate(
      "reportedUser",
      "A report must reference a user or a booking."
    );
  }
});

reportSchema.index({ reporter: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reportedUser: 1 });
reportSchema.index({ booking: 1 });

const Report = mongoose.model<IReport>("Report", reportSchema);

export default Report;