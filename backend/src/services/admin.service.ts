import { Types } from "mongoose";
import User from "../models/User";
import ProviderProfile from "../models/ProviderProfile";
import Booking from "../models/Booking";
import ChargingPort from "../models/ChargingPort";
import Report from "../models/Report";
import Complaint from "../models/Complaint";

export const getAdminDashboardStats = async () => {
  const [
    totalUsers,
    seekers,
    providers,
    admins,
    activeUsers,
    inactiveUsers,

    pendingProviders,
    approvedProviders,
    rejectedProviders,

    totalBookings,
    pendingBookings,
    acceptedBookings,
    rejectedBookings,
    cancelledBookings,
    completedBookings,

    totalPorts,
    availablePorts,
    unavailablePorts,

    bookingValue,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "seeker" }),
    User.countDocuments({ role: "provider" }),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),

    ProviderProfile.countDocuments({ verificationStatus: "pending" }),
    ProviderProfile.countDocuments({ verificationStatus: "approved" }),
    ProviderProfile.countDocuments({ verificationStatus: "rejected" }),

    Booking.countDocuments(),
    Booking.countDocuments({ status: "pending" }),
    Booking.countDocuments({ status: "accepted" }),
    Booking.countDocuments({ status: "rejected" }),
    Booking.countDocuments({ status: "cancelled" }),
    Booking.countDocuments({ status: "completed" }),

    ChargingPort.countDocuments(),
    ChargingPort.countDocuments({ isAvailable: true }),
    ChargingPort.countDocuments({ isAvailable: false }),

    Booking.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$estimatedCost" },
        },
      },
    ]),
  ]);

  return {
    users: {
      total: totalUsers,
      seekers,
      providers,
      admins,
      active: activeUsers,
      inactive: inactiveUsers,
    },

    providerVerification: {
      pending: pendingProviders,
      approved: approvedProviders,
      rejected: rejectedProviders,
    },

    bookings: {
      total: totalBookings,
      pending: pendingBookings,
      accepted: acceptedBookings,
      rejected: rejectedBookings,
      cancelled: cancelledBookings,
      completed: completedBookings,
      estimatedBookingValue: bookingValue[0]?.total ?? 0,
    },

    chargingPorts: {
      total: totalPorts,
      available: availablePorts,
      unavailable: unavailablePorts,
    },
  };
};

interface GetAdminUsersOptions {
  page: number;
  limit: number;
  search?: string;
  role?: "seeker" | "provider" | "admin";
  status?: "active" | "inactive";
}

export const getAdminUsers = async ({
  page,
  limit,
  search,
  role,
  status,
}: GetAdminUsersOptions) => {
  const filter: Record<string, unknown> = {};

  if (role) {
    filter.role = role;
  }

  if (status) {
    filter.isActive = status === "active";
  }

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
      { phone: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email phone role isVerified isActive createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAdminUserDetails = async (userId: string) => {
  const user = await User.findById(userId)
    .select("name email phone role isVerified isActive createdAt updatedAt")
    .lean();

  if (!user) {
    throw new Error("User not found");
  }

    const providerProfile = await ProviderProfile.findOne({
    user: userId,
  }).select("_id").lean();

  const bookingFilter = providerProfile
    ? {
        $or: [
          { seeker: userId },
          { provider: providerProfile._id },
        ],
      }
    : { seeker: userId };

  const bookings = await Booking.find(bookingFilter)
    .select(
      "device status requestedStartTime durationHours estimatedCost createdAt"
    )
    .populate("seeker", "name")
    .populate({
      path: "provider",
      select: "user",
      populate: {
        path: "user",
        select: "name",
      },
    })
    .populate("chargingPort", "name")
    .sort({ createdAt: -1 })
    .lean();

  return {
    user,
    bookings,
  };
};

export const updateAdminUserStatus = async (
  userId: string,
  isActive: boolean,
  adminId: string
) => {
  if (userId === adminId) {
    throw new Error("You cannot change your own account status");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role === "admin") {
    throw new Error("Admin account status cannot be changed");
  }

  user.isActive = isActive;
  await user.save();

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

interface GetAdminProvidersOptions {
  page: number;
  limit: number;
  search?: string;
  status?: "pending" | "approved" | "rejected";
}

export const getAdminProviders = async ({
  page,
  limit,
  search,
  status,
}: GetAdminProvidersOptions) => {
  const filter: Record<string, unknown> = {};

  if (status) {
    filter.verificationStatus = status;
  }

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ],
    }).select("_id").lean();

    filter.user = { $in: matchingUsers.map((user) => user._id) };
  }

  const skip = (page - 1) * limit;

  const [providers, total] = await Promise.all([
    ProviderProfile.find(filter)
      .populate("user", "name email phone isActive createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    ProviderProfile.countDocuments(filter),
  ]);

  const providerIds = providers.map((provider) => provider._id);

  const ports = await ChargingPort.find({
    provider: { $in: providerIds },
  })
    .select("provider name connectors supportedDevices powerOutput pricePerHour isAvailable")
    .lean();

  const providersWithPorts = providers.map((provider) => ({
    ...provider,
    chargingPorts: ports.filter(
      (port) => port.provider.toString() === provider._id.toString()
    ),
  }));

  return {
    providers: providersWithPorts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateProviderVerification = async (
  providerId: string,
  verificationStatus: "approved" | "rejected",
  adminId: string
) => {
  const provider = await ProviderProfile.findById(providerId);

  if (!provider) {
    throw new Error("Provider application not found");
  }

  provider.verificationStatus = verificationStatus;

  provider.verificationHistory.push({
    status: verificationStatus,
    reviewedBy: new Types.ObjectId(adminId),
    reviewedAt: new Date(),
  });

  await provider.save();

  return provider;
};

export const getProviderVerificationHistory = async (
  providerId: string
) => {
  const provider = await ProviderProfile.findById(providerId)
    .select("verificationStatus verificationHistory")
    .populate("verificationHistory.reviewedBy", "name email")
    .lean();

  if (!provider) {
    throw new Error("Provider application not found");
  }

  return provider;
};

interface GetAdminBookingsOptions {
  page: number;
  limit: number;
  search?: string;
  status?: "pending" | "accepted" | "rejected" | "cancelled" | "completed";
}

export const getAdminBookings = async ({
  page,
  limit,
  search,
  status,
}: GetAdminBookingsOptions) => {
  const filter: Record<string, unknown> = {};

  if (status) {
    filter.status = status;
  }

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const searchRegex = new RegExp(escapedSearch, "i");

    const matchingUsers = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
      ],
    })
      .select("_id")
      .lean();

    const matchingUserIds = matchingUsers.map((user) => user._id);

    const matchingProviders = await ProviderProfile.find({
      user: { $in: matchingUserIds },
    })
      .select("_id")
      .lean();

    const matchingPorts = await ChargingPort.find({
      name: searchRegex,
    })
      .select("_id")
      .lean();

    filter.$or = [
      { seeker: { $in: matchingUserIds } },
      { provider: { $in: matchingProviders.map((item) => item._id) } },
      { chargingPort: { $in: matchingPorts.map((item) => item._id) } },
    ];
  }

  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate("seeker", "name email phone")
      .populate({
        path: "provider",
        select: "user address verificationStatus",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate(
        "chargingPort",
        "name connectors supportedDevices powerOutput pricePerHour"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Booking.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAdminBookingDetails = async (bookingId: string) => {
  const booking = await Booking.findById(bookingId)
    .populate("seeker", "name email phone")
    .populate({
      path: "provider",
      select: "user address description location verificationStatus",
      populate: {
        path: "user",
        select: "name email phone",
      },
    })
    .populate(
      "chargingPort",
      "name connectors supportedDevices powerOutput pricePerHour isAvailable"
    )
    .lean();

  if (!booking) {
    throw new Error("Booking not found");
  }

  return booking;
};

interface GetAdminSubmissionsOptions {
  page: number;
  limit: number;
  search?: string;
  status?: "pending" | "reviewing" | "resolved" | "dismissed";
}

export const getAdminReports = async ({
  page,
  limit,
  search,
  status,
}: GetAdminSubmissionsOptions) => {
  const filter: Record<string, unknown> = {};

  if (status) {
    filter.status = status;
  }

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const searchRegex = new RegExp(escapedSearch, "i");

    const matchingUsers = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex },
      ],
    })
      .select("_id")
      .lean();

    const matchingUserIds = matchingUsers.map((user) => user._id);

    filter.$or = [
      { reporter: { $in: matchingUserIds } },
      { reportedUser: { $in: matchingUserIds } },
      { description: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "name email phone")
      .populate("reportedUser", "name email phone")
      .populate("booking", "device status requestedStartTime estimatedCost")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Report.countDocuments(filter),
  ]);

  return {
    reports,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAdminReportDetails = async (reportId: string) => {
  const report = await Report.findById(reportId)
    .populate("reporter", "name email phone")
    .populate("reportedUser", "name email phone")
    .populate({
      path: "booking",
      populate: [
        { path: "seeker", select: "name email phone" },
        {
          path: "provider",
          select: "user address",
          populate: { path: "user", select: "name email phone" },
        },
        { path: "chargingPort", select: "name" },
      ],
    })
    .populate("reviewedBy", "name")
    .lean();

  if (!report) {
    throw new Error("Report not found");
  }

  return report;
};

export const updateAdminReport = async (
  reportId: string,
  status: "pending" | "reviewing" | "resolved" | "dismissed",
  adminNote: string,
  adminId: string
) => {
  const report = await Report.findById(reportId);

  if (!report) {
    throw new Error("Report not found");
  }

  report.status = status;
  report.adminNote = adminNote;
  report.reviewedBy = new Types.ObjectId(adminId);
  report.reviewedAt = new Date();

  await report.save();

  return report;
};

export const getAdminComplaints = async ({
  page,
  limit,
  search,
  status,
}: GetAdminSubmissionsOptions) => {
  const filter: Record<string, unknown> = {};

  if (status) {
    filter.status = status;
  }

  if (search?.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const searchRegex = new RegExp(escapedSearch, "i");

    const matchingUsers = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex },
      ],
    })
      .select("_id")
      .lean();

    filter.$or = [
      { user: { $in: matchingUsers.map((user) => user._id) } },
      { subject: searchRegex },
      { description: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate("user", "name email phone")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Complaint.countDocuments(filter),
  ]);

  return {
    complaints,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getAdminComplaintDetails = async (
  complaintId: string
) => {
  const complaint = await Complaint.findById(complaintId)
    .populate("user", "name email phone")
    .populate("reviewedBy", "name")
    .lean();

  if (!complaint) {
    throw new Error("Complaint not found");
  }

  return complaint;
};

export const updateAdminComplaint = async (
  complaintId: string,
  status: "pending" | "reviewing" | "resolved" | "dismissed",
  adminNote: string,
  adminId: string
) => {
  const complaint = await Complaint.findById(complaintId);

  if (!complaint) {
    throw new Error("Complaint not found");
  }

  complaint.status = status;
  complaint.adminNote = adminNote;
  complaint.reviewedBy = new Types.ObjectId(adminId);
  complaint.reviewedAt = new Date();

  await complaint.save();

  return complaint;
};