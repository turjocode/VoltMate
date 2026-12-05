import ProviderProfile from "../models/ProviderProfile";
import Booking from "../models/Booking";
import User from "../models/User";
import ChargingPort from "../models/ChargingPort";

export const getProviderBookings = async (userId: string) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (user.role !== "provider") throw new Error("Provider access required");

  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) throw new Error("Provider profile not found");

  const bookings = await Booking.find({ provider: profile._id })
    .populate("seeker", "name email phone")
    .populate("chargingPort", "name connectors powerOutput pricePerHour")
    .sort({ createdAt: -1 });

  return bookings;
};

export const updateBookingStatus = async (
  userId: string,
  bookingId: string,
  status: "accepted" | "rejected" | "completed"
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (user.role !== "provider") throw new Error("Provider access required");

  const profile = await ProviderProfile.findOne({ user: userId });

  if (!profile) throw new Error("Provider profile not found");

  const booking = await Booking.findOne({
    _id: bookingId,
    provider: profile._id,
  });

  if (!booking) throw new Error("Booking not found");

  if (status === "completed") {
    if (booking.status !== "accepted") {
      throw new Error("Only accepted bookings can be completed");
    }
  } else {
    if (booking.status !== "pending") {
      throw new Error("Only pending bookings can be updated");
    }
  }

  booking.status = status;
  await booking.save();

  return booking;
};

export const createSeekerBooking = async (
  userId: string,
  data: {
    chargingPortId: string;
    device: "phone" | "laptop" | "tablet" | "smartwatch" | "power-bank";
    requestedStartTime: string;
    durationHours: number;
    seekerNote: string;
  }
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (!["seeker", "provider"].includes(user.role)) {throw new Error("Seeker access required");}

  const port = await ChargingPort.findById(data.chargingPortId);

  if (!port || !port.isAvailable) {
    throw new Error("Charging port is unavailable");
  }

  if (!port.supportedDevices.includes(data.device)) {
    throw new Error("This port does not support the selected device");
  }

  const profile = await ProviderProfile.findOne({
    _id: port.provider,
    verificationStatus: "approved",
    isAvailable: true,
  });

  if (!profile) {
    throw new Error("Provider is unavailable");
  }

  const requestedStartTime = new Date(data.requestedStartTime);

  if (requestedStartTime <= new Date()) {
    throw new Error("Booking time must be in the future");
  }

  const estimatedCost = port.pricePerHour * data.durationHours;

  const booking = await Booking.create({
    seeker: userId,
    provider: profile._id,
    chargingPort: port._id,
    device: data.device,
    requestedStartTime,
    durationHours: data.durationHours,
    estimatedCost,
    seekerNote: data.seekerNote,
  });

  return booking;
};

export const getSeekerBookings = async (userId: string) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (!["seeker", "provider"].includes(user.role)) {throw new Error("Seeker access required");}

  const bookings = await Booking.find({ seeker: userId }) 
    .populate({ path: "provider", select: "address user", populate: { path: "user", select: "name",},})
    .populate("chargingPort", "name connectors powerOutput pricePerHour")
    .sort({ createdAt: -1 });

  return bookings;
};

export const cancelSeekerBooking = async (
  userId: string,
  bookingId: string
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");
  if (!["seeker", "provider"].includes(user.role)) {throw new Error("Seeker access required");}

  const booking = await Booking.findOne({
    _id: bookingId,
    seeker: userId,
  });

  if (!booking) throw new Error("Booking not found");

  if (booking.status !== "pending") {
    throw new Error("Only pending bookings can be cancelled");
  }

  booking.status = "cancelled";
  await booking.save();

  return booking;
};

export const confirmSimulatedPayment = async (
  userId: string,
  bookingId: string,
  paymentMethod: "bkash" | "nagad" | "card"
) => {
  const user = await User.findById(userId).select("role isActive");

  if (!user) throw new Error("User not found");
  if (!user.isActive) throw new Error("Your account is inactive");

  if (!["seeker", "provider"].includes(user.role)) {
    throw new Error("Seeker access required");
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    seeker: userId,
  });

  if (!booking) throw new Error("Booking not found");

  if (booking.status !== "accepted") {
    throw new Error("Only accepted bookings can be paid");
  }

  if (booking.paymentStatus === "simulated_paid") {
    throw new Error("This booking has already been paid");
  }

  const updatedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      seeker: userId,
      status: "accepted",
      $or: [
        { paymentStatus: "unpaid" },
        { paymentStatus: { $exists: false } },
      ],
    },
    {
      $set: {
        paymentStatus: "simulated_paid",
        paymentMethod,
        paidAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedBooking) {
    throw new Error("Payment status has changed. Please refresh your booking.");
  }

  return updatedBooking;
};