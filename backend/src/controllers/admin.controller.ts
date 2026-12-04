import { Request, Response, RequestHandler } from "express";
import { Types } from "mongoose";

import {
  getAdminDashboardStats,
  getAdminUsers as getAdminUsersService,
  getAdminUserDetails as getAdminUserDetailsService,
  updateAdminUserStatus as updateAdminUserStatusService,
  getAdminProviders as getAdminProvidersService,
  updateProviderVerification as updateProviderVerificationService,
  getProviderVerificationHistory as getProviderVerificationHistoryService,
  getAdminBookings as getAdminBookingsService,
  getAdminBookingDetails as getAdminBookingDetailsService,
  getAdminReports as getAdminReportsService,
  getAdminReportDetails as getAdminReportDetailsService,
  updateAdminReport as updateAdminReportService,
  getAdminComplaints as getAdminComplaintsService,
  getAdminComplaintDetails as getAdminComplaintDetailsService,
  updateAdminComplaint as updateAdminComplaintService,
} from "../services/admin.service";

export const getAdminDashboard: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const stats = await getAdminDashboardStats();

    res.status(200).json({
      success: true,
      message: "Admin dashboard statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve admin dashboard statistics",
    });
  }
};

// Get all users with search, filters, and pagination.
export const getAdminUsers: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
      return;
    }

    const role = req.query.role;
    const status = req.query.status;
    const search = req.query.search;

    if (
      role !== undefined &&
      !["seeker", "provider", "admin"].includes(String(role))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid user role filter",
      });
      return;
    }

    if (
      status !== undefined &&
      !["active", "inactive"].includes(String(status))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid account status filter",
      });
      return;
    }

    const result = await getAdminUsersService({
      page,
      limit,
      search: typeof search === "string" ? search : undefined,
      role: role as "seeker" | "provider" | "admin" | undefined,
      status: status as "active" | "inactive" | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Admin users error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

// Get an individual user's details and booking history.
export const getAdminUserDetails: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = Array.isArray(req.params.userId)
         ? req.params.userId[0]
         : req.params.userId;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
      return;
    }

    const result = await getAdminUserDetailsService(userId);

    res.status(200).json({
      success: true,
      message: "User details retrieved successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "User not found") {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin user details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve user details",
    });
  }
};

// Activate or deactivate a user account.
export const updateAdminUserStatus: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = Array.isArray(req.params.userId)
         ? req.params.userId[0]
         : req.params.userId;
    
    const { isActive } = req.body;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
      return;
    }

    if (typeof isActive !== "boolean") {
      res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const updatedUser = await updateAdminUserStatusService(
      userId,
      isActive,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
      data: updatedUser,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "User not found") {
        res.status(404).json({
          success: false,
          message: error.message,
        });
        return;
      }

      if (
        error.message.includes("cannot") ||
        error.message.includes("cannot be changed")
      ) {
        res.status(403).json({
          success: false,
          message: error.message,
        });
        return;
      }
    }

    console.error("Admin user status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update user account status",
    });
  }
};

export const getAdminProviders: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
      return;
    }

    const status = req.query.status;
    const search = req.query.search;

    if (
      status !== undefined &&
      !["pending", "approved", "rejected"].includes(String(status))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid verification status filter",
      });
      return;
    }

    const result = await getAdminProvidersService({
      page,
      limit,
      search: typeof search === "string" ? search : undefined,
      status: status as "pending" | "approved" | "rejected" | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Provider applications retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Admin providers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve provider applications",
    });
  }
};

export const updateAdminProviderVerification: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const providerId = Array.isArray(req.params.providerId)
      ? req.params.providerId[0]
      : req.params.providerId;

    const { verificationStatus } = req.body;

    if (!Types.ObjectId.isValid(providerId)) {
      res.status(400).json({
        success: false,
        message: "Invalid provider ID",
      });
      return;
    }

    if (!["approved", "rejected"].includes(verificationStatus)) {
      res.status(400).json({
        success: false,
        message: "Verification status must be approved or rejected",
      });
      return;
    }

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    const updatedProvider = await updateProviderVerificationService(
        providerId,
        verificationStatus,
        req.user.userId
    );

    res.status(200).json({
      success: true,
      message: `Provider application ${verificationStatus} successfully`,
      data: updatedProvider,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Provider application not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin provider verification error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update provider verification",
    });
  }
};

export const getAdminProviderVerificationHistory: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const providerId = Array.isArray(req.params.providerId)
      ? req.params.providerId[0]
      : req.params.providerId;

    if (!Types.ObjectId.isValid(providerId)) {
      res.status(400).json({
        success: false,
        message: "Invalid provider ID",
      });
      return;
    }

    const history = await getProviderVerificationHistoryService(providerId);

    res.status(200).json({
      success: true,
      message: "Provider verification history retrieved successfully",
      data: history,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Provider application not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Provider verification history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve verification history",
    });
  }
};

// Get all bookings with search, status filters, and pagination.
export const getAdminBookings: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
      return;
    }

    const status = req.query.status;
    const search = req.query.search;

    const validStatuses = [
      "pending",
      "accepted",
      "rejected",
      "cancelled",
      "completed",
    ];

    if (
      status !== undefined &&
      !validStatuses.includes(String(status))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid booking status filter",
      });
      return;
    }

    const result = await getAdminBookingsService({
      page,
      limit,
      search: typeof search === "string" ? search : undefined,
      status: status as
        | "pending"
        | "accepted"
        | "rejected"
        | "cancelled"
        | "completed"
        | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Admin bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve bookings",
    });
  }
};

// Get an individual booking's complete details.
export const getAdminBookingDetails: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookingId = Array.isArray(req.params.bookingId)
      ? req.params.bookingId[0]
      : req.params.bookingId;

    if (!Types.ObjectId.isValid(bookingId)) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await getAdminBookingDetailsService(bookingId);

    res.status(200).json({
      success: true,
      message: "Booking details retrieved successfully",
      data: booking,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Booking not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin booking details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve booking details",
    });
  }
};

const validSubmissionStatuses = [
  "pending",
  "reviewing",
  "resolved",
  "dismissed",
];

const getSubmissionPagination = (req: Request) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return null;
  }

  return {
    page,
    limit,
    search: typeof req.query.search === "string"
      ? req.query.search
      : undefined,
    status: req.query.status,
  };
};

// REPORTS

export const getAdminReports: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const options = getSubmissionPagination(req);

    if (!options) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
      return;
    }

    if (
      options.status !== undefined &&
      !validSubmissionStatuses.includes(String(options.status))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid report status filter",
      });
      return;
    }

    const result = await getAdminReportsService({
      page: options.page,
      limit: options.limit,
      search: options.search,
      status: options.status as
        | "pending"
        | "reviewing"
        | "resolved"
        | "dismissed"
        | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Reports retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Admin reports error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve reports",
    });
  }
};

export const getAdminReportDetails: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const reportId = Array.isArray(req.params.reportId)
      ? req.params.reportId[0]
      : req.params.reportId;

    if (!Types.ObjectId.isValid(reportId)) {
      res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
      return;
    }

    const report = await getAdminReportDetailsService(reportId);

    res.status(200).json({
      success: true,
      message: "Report details retrieved successfully",
      data: report,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Report not found") {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin report details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve report details",
    });
  }
};

export const updateAdminReport: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const reportId = Array.isArray(req.params.reportId)
      ? req.params.reportId[0]
      : req.params.reportId;

    const { status, adminNote } = req.body;

    if (!Types.ObjectId.isValid(reportId)) {
      res.status(400).json({
        success: false,
        message: "Invalid report ID",
      });
      return;
    }

    if (!validSubmissionStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid report status",
      });
      return;
    }

    if (
      typeof adminNote !== "string" ||
      adminNote.length > 2000
    ) {
      res.status(400).json({
        success: false,
        message: "Admin note must be a string of at most 2000 characters",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const report = await updateAdminReportService(
      reportId,
      status,
      adminNote,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Report updated successfully",
      data: report,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Report not found") {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin report update error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update report",
    });
  }
};

// COMPLAINTS

export const getAdminComplaints: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const options = getSubmissionPagination(req);

    if (!options) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
      return;
    }

    if (
      options.status !== undefined &&
      !validSubmissionStatuses.includes(String(options.status))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint status filter",
      });
      return;
    }

    const result = await getAdminComplaintsService({
      page: options.page,
      limit: options.limit,
      search: options.search,
      status: options.status as
        | "pending"
        | "reviewing"
        | "resolved"
        | "dismissed"
        | undefined,
    });

    res.status(200).json({
      success: true,
      message: "Complaints retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Admin complaints error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve complaints",
    });
  }
};

export const getAdminComplaintDetails: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const complaintId = Array.isArray(req.params.complaintId)
      ? req.params.complaintId[0]
      : req.params.complaintId;

    if (!Types.ObjectId.isValid(complaintId)) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
      return;
    }

    const complaint =
      await getAdminComplaintDetailsService(complaintId);

    res.status(200).json({
      success: true,
      message: "Complaint details retrieved successfully",
      data: complaint,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Complaint not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin complaint details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve complaint details",
    });
  }
};

export const updateAdminComplaint: RequestHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const complaintId = Array.isArray(req.params.complaintId)
      ? req.params.complaintId[0]
      : req.params.complaintId;

    const { status, adminNote } = req.body;

    if (!Types.ObjectId.isValid(complaintId)) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
      return;
    }

    if (!validSubmissionStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid complaint status",
      });
      return;
    }

    if (
      typeof adminNote !== "string" ||
      adminNote.length > 2000
    ) {
      res.status(400).json({
        success: false,
        message: "Admin note must be a string of at most 2000 characters",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const complaint = await updateAdminComplaintService(
      complaintId,
      status,
      adminNote,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      data: complaint,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Complaint not found"
    ) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin complaint update error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update complaint",
    });
  }
};