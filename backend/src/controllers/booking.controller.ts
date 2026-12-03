import { Request, Response } from "express";
import { getProviderBookings, updateBookingStatus, getSeekerBookings} from "../services/booking.service";
import { createSeekerBooking } from "../services/booking.service";
import { createBookingSchema } from "../validators/booking.validators";
import { cancelSeekerBooking } from "../services/booking.service";


export const getBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getProviderBookings(req.user!.userId);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load bookings";

    const statusCode =
      message === "User not found" || message === "Provider profile not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Provider access required"
          ? 403
          : 500;

    res.status(statusCode).json({ success: false, message });
  }
};

export const changeBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { status } = req.body;

  if (
    status !== "accepted" &&
    status !== "rejected" &&
    status !== "completed"
  ) {
    res.status(400).json({
      success: false,
      message: "Status must be accepted, rejected, or completed",
    });
    return;
  }

  try {
    const booking = await updateBookingStatus(
      req.user!.userId,
      req.params.bookingId as string,
      status
    );

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update booking";

    const statusCode =
      message === "User not found" ||
      message === "Provider profile not found" ||
      message === "Booking not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Provider access required"
          ? 403
          : message === "Only pending bookings can be updated" ||
              message === "Only accepted bookings can be completed"
            ? 409
            : 500;

    res.status(statusCode).json({ success: false, message });
  }
};

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = createBookingSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: validation.error.issues[0]?.message || "Invalid booking data",
    });
    return;
  }

  try {
    const booking = await createSeekerBooking(
      req.user!.userId,
      validation.data
    );

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create booking";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Seeker access required"
          ? 403
          : message === "Charging port is unavailable" ||
              message === "This port does not support the selected device" ||
              message === "Provider is unavailable"
            ? 400
            : message === "Booking time must be in the future"
              ? 400
              : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const getMyBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getSeekerBookings(req.user!.userId);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load bookings";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Seeker access required"
          ? 403
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const getSeekerDashboard = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bookings = await getSeekerBookings(req.user!.userId);

    const statistics = {
      totalBookings: bookings.length,
      pendingBookings: bookings.filter(
        (booking) => booking.status === "pending"
      ).length,
      completedBookings: bookings.filter(
        (booking) => booking.status === "completed"
      ).length,
    };

    res.status(200).json({
      success: true,
      data: {
        statistics,
        recentBookings: bookings.slice(0, 3),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load seeker dashboard";

    const statusCode =
      message === "User not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Seeker access required"
          ? 403
          : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const cancelMyBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await cancelSeekerBooking(
      req.user!.userId,
      req.params.bookingId as string
    );

    res.status(200).json({
      success: true,
      data: booking,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to cancel booking";

    const statusCode =
      message === "User not found" || message === "Booking not found"
        ? 404
        : message === "Your account is inactive" ||
            message === "Seeker access required"
          ? 403
          : message === "Only pending bookings can be cancelled"
            ? 409
            : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};