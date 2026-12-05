import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyBookings.css";

const API_URL = import.meta.env.VITE_API_URL;

interface Booking {
  _id: string;
  provider: {address: string;} | null;
  chargingPort: {name: string; connectors: string[]; powerOutput: number; pricePerHour: number;} | null;
  device: string;
  requestedStartTime: string;
  durationHours: number;
  estimatedCost: number;
  status: "pending" | "accepted" | "rejected" | "cancelled" | "completed";
  seekerNote: string;
  providerNote: string;
  createdAt: string;
  paymentStatus: "unpaid" | "simulated_paid";
  paymentMethod: "bkash" | "nagad" | "card" | null;
  paidAt: string | null;
}

function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/seekers/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load bookings");
        }

        setBookings(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const cancelBooking = async (bookingId: string) => {
  if (cancellingBookingId) return;

  try {
    setCancellingBookingId(bookingId);
    setActionMessage("");

    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(
      `${API_URL}/seekers/bookings/${bookingId}/cancel`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to cancel booking");
    }

    setBookings((previous) =>
      previous.map((booking) =>
        booking._id === bookingId
          ? { ...booking, status: "cancelled" }
          : booking
      )
    );

    setActionMessage("Booking cancelled successfully.");
  } catch (err) {
    setActionMessage(
      err instanceof Error ? err.message : "Failed to cancel booking"
    );
  } finally {
    setCancellingBookingId(null);
  }
};

  if (loading) return <p>Loading your bookings...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-header">
        <div>
          <h1>My Bookings</h1>
          <p>Track and manage your charging requests.</p>
        </div>
        {actionMessage && (
  <p role="status">{actionMessage}</p>
)}
      </div>

      {bookings.length === 0 ? (
        <div className="my-bookings-empty">
          <h2>No bookings yet</h2>
          <p>Your charging requests will appear here.</p>
        </div>
      ) : (
        <div className="my-bookings-list">
          {bookings.map((booking) => (
            <div className="my-booking-card" key={booking._id}>
              <div className="my-booking-card-header">
                <h2>{booking.chargingPort?.name || "Charging Port"}</h2>
                <span className={`my-booking-status ${booking.status}`}>
                  {booking.status}
                </span>
              </div>

              <div className="my-booking-details">
                <p>
                  <strong>Location:</strong>{" "}
                  {booking.provider?.address || "Unavailable"}
                </p>
                <p><strong>Device:</strong> {booking.device}</p>
                <p>
                  <strong>Connectors:</strong>{" "}
                  {booking.chargingPort?.connectors.join(", ") || "Unavailable"}
                </p>
                <p>
                  <strong>Power Output:</strong>{" "}
                  {booking.chargingPort?.powerOutput ?? "Unavailable"} W
                </p>
                <p>
                  <strong>Start Time:</strong>{" "}
                  {new Date(booking.requestedStartTime).toLocaleString()}
                </p>
                <p><strong>Duration:</strong> {booking.durationHours} hours</p>
                <p><strong>Estimated Cost:</strong> ৳{booking.estimatedCost}</p>
                <p>
                  <strong>Your Note:</strong>{" "}
                  {booking.seekerNote || "No note provided"}
                </p>
                <p>
                  <strong>Provider Note:</strong>{" "}
                  {booking.providerNote || "No response yet"}
                </p>
              </div>
              {booking.status === "pending" && (
                <button type="button" onClick={() => cancelBooking(booking._id)} disabled={cancellingBookingId !== null}>
                   {cancellingBookingId === booking._id ? "Cancelling..." : "Cancel Booking"}
                 </button>
              )}
              {booking.status === "accepted" && booking.paymentStatus === "unpaid" && (
                <button type="button" onClick={() => navigate(`/seeker/payment/${booking._id}`)} className="pay-now-button"> Pay Now</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;