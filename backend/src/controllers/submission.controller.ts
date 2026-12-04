import { Request, Response } from "express";
import mongoose from "mongoose";
import Report from "../models/Report";
import Complaint from "../models/Complaint";
import User from "../models/User";
import Booking from "../models/Booking";

const reportReasons = [
  "harassment",
  "fraud_suspicion",
  "unsafe_behavior",
  "inappropriate_behavior",
  "fake_profile",
  "booking_issue",
  "other",
] as const;

const complaintCategories = [
  "account",
  "technical",
  "booking",
  "provider_service",
  "safety",
  "payment",
  "other",
] as const;

const isValidObjectId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

export const createReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const reporterId = req.user?.userId;

    if (!reporterId) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }

    const { reportedUserId, bookingId, reason, description } = req.body;

    if (!reportReasons.includes(reason)) {
      res.status(400).json({ success: false, message: "Invalid report reason" });
      return;
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 2000
    ) {
      res.status(400).json({
        success: false,
        message: "Description must be between 10 and 2000 characters",
      });
      return;
    }

    if (!reportedUserId && !bookingId) {
      res.status(400).json({
        success: false,
        message: "A report must reference a user or a booking",
      });
      return;
    }

    if (reportedUserId && !isValidObjectId(reportedUserId)) {
      res.status(400).json({ success: false, message: "Invalid reported user ID" });
      return;
    }

    if (bookingId && !isValidObjectId(bookingId)) {
      res.status(400).json({ success: false, message: "Invalid booking ID" });
      return;
    }

    if (reportedUserId === reporterId) {
      res.status(400).json({ success: false, message: "You cannot report yourself" });
      return;
    }

    if (reportedUserId) {
      const reportedUser = await User.findById(reportedUserId).select("_id");

      if (!reportedUser) {
        res.status(404).json({ success: false, message: "Reported user not found" });
        return;
      }
    }

    if (bookingId) {
      const booking = await Booking.findById(bookingId)
        .select("seeker provider")
        .populate({ path: "provider", select: "user" });

      if (!booking) {
        res.status(404).json({ success: false, message: "Booking not found" });
        return;
      }

      const providerProfile = booking.provider as
        | { user?: mongoose.Types.ObjectId }
        | null;

      const seekerId = booking.seeker.toString();
      const providerUserId = providerProfile?.user?.toString();

      if (reporterId !== seekerId && reporterId !== providerUserId) {
        res.status(403).json({
          success: false,
          message: "You can only report bookings you are involved in",
        });
        return;
      }

      if (
        reportedUserId &&
        reportedUserId !== seekerId &&
        reportedUserId !== providerUserId
      ) {
        res.status(400).json({
          success: false,
          message: "The reported user must be involved in the selected booking",
        });
        return;
      }
    }

    const report = await Report.create({
      reporter: reporterId,
      reportedUser: reportedUserId || undefined,
      booking: bookingId || undefined,
      reason,
      description: description.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      data: {_id: report._id, reason: report.reason, description: report.description, status: report.status, createdAt: report.createdAt,},
    });
  } catch (error) {
    console.error("Create report error:", error);
    res.status(500).json({ success: false, message: "Failed to submit report" });
  }
};

export const getMyReports = async (req: Request, res: Response): Promise<void> => {
  try {
    const reporterId = req.user?.userId;

    if (!reporterId) {
      res.status(401).json({ success: false, message: "Authentication required" });
      return;
    }

    const reports = await Report.find({ reporter: reporterId })
      .select("-adminNote -reviewedBy -reviewedAt")
      .populate("reportedUser", "name")
      .populate("booking", "device status requestedStartTime")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Get my reports error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve reports" });
  }
};

export const createComplaint = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const { category, subject, description } = req.body;

    if (!complaintCategories.includes(category)) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint category",
      });
      return;
    }

    if (
      typeof subject !== "string" ||
      subject.trim().length < 5 ||
      subject.trim().length > 150
    ) {
      res.status(400).json({
        success: false,
        message: "Subject must be between 5 and 150 characters",
      });
      return;
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      res.status(400).json({
        success: false,
        message: "Description must be between 10 and 3000 characters",
      });
      return;
    }

    const complaint = await Complaint.create({
      user: userId,
      category,
      subject: subject.trim(),
      description: description.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      data: {_id: complaint._id, category: complaint.category, subject: complaint.subject, description: complaint.description, status: complaint.status, createdAt: complaint.createdAt,},
    });
  } catch (error) {
    console.error("Create complaint error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit complaint",
    });
  }
};

export const getMyComplaints = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const complaints = await Complaint.find({ user: userId })
      .select("-adminNote -reviewedBy -reviewedAt")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve complaints",
    });
  }
};