import { useEffect, useState } from "react";
import "./ProviderBookings.css";

const API_URL = import.meta.env.VITE_API_URL;

interface Booking {
  _id: string;
  seeker: {
    name: string;
    email: string;
    phone: string;
  };
  chargingPort: {
    name: string;
    connectors: string[];
    powerOutput: number;
    pricePerHour: number;
  };
  device: string;
  requestedStartTime: string;
  durationHours: number;
  estimatedCost: number;
  status: string;
  seekerNote: string;
  providerNote: string;
  createdAt: string;
}

function ProviderBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);


  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/providers/bookings`, {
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

    const updateBookingStatus = async (
  bookingId: string,
  status: "accepted" | "rejected" | "completed"
) => {
  if (updatingBookingId) return;

  try {
    setUpdatingBookingId(bookingId);

    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(
      `${API_URL}/providers/bookings/${bookingId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update booking");
    }

    setBookings((previous) =>
      previous.map((booking) =>
        booking._id === bookingId
          ? { ...booking, status }
          : booking
      )
    );
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Failed to update booking"
    );
  } finally {
    setUpdatingBookingId(null);
  }
};
  if (loading) return <p>Loading bookings...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="provider-bookings-page">
      <div className="provider-bookings-header">
        <div>
          <h1>Bookings</h1>
          <p>Manage incoming charging requests.</p>
        </div>
      </div>

      {bookings.length === 0 ? (
  <p>You don't have any booking requests yet.</p>
) : (
  <div className="provider-bookings-list">
    {bookings.map((booking) => (
      <div className="provider-booking-card" key={booking._id}>
        <div className="provider-booking-card-header">
          <h2>{booking.chargingPort?.name || "Charging Port"}</h2>
          <span className={`booking-status ${booking.status}`}>
            {booking.status}
          </span>
        </div>

        <div className="provider-booking-details">
          <p><strong>Seeker:</strong> {booking.seeker?.name || "Unavailable"}</p>
          <p><strong>Email:</strong> {booking.seeker?.email || "Unavailable"}</p>
          <p><strong>Phone:</strong> {booking.seeker?.phone || "Unavailable"}</p>
          <p><strong>Device:</strong> {booking.device}</p>
          <p><strong>Connectors:</strong> {booking.chargingPort?.connectors?.join(", ") || "Unavailable"}</p>
          <p><strong>Power Output:</strong> {booking.chargingPort?.powerOutput ?? "Unavailable"} W</p>
          <p><strong>Requested Start:</strong> {new Date(booking.requestedStartTime).toLocaleString()}</p>
          <p><strong>Duration:</strong> {booking.durationHours} hours</p>
          <p><strong>Estimated Cost:</strong> ৳{booking.estimatedCost}</p>
          <p><strong>Note:</strong> {booking.seekerNote || "No note provided"}</p>
        </div>

        {booking.status === "pending" && (
          <div className="provider-booking-actions">
            <button
              type="button"
              onClick={() => updateBookingStatus(booking._id, "accepted")}
              disabled={updatingBookingId !== null}
            >
              {updatingBookingId === booking._id ? "Updating..." : "Accept"}
            </button>

            <button
              type="button"
              onClick={() => updateBookingStatus(booking._id, "rejected")}
              disabled={updatingBookingId !== null}
            >
              {updatingBookingId === booking._id ? "Updating..." : "Reject"}
            </button>
          </div>
        )}

        {booking.status === "accepted" && (
          <div className="provider-booking-actions">
            <button
            type="button"
            onClick={() => updateBookingStatus(booking._id, "completed")}
            disabled={updatingBookingId !== null}
          >
            {updatingBookingId === booking._id
               ? "Updating..."
               : "Mark as Completed"}
            </button>
          </div>
        )}
        
      </div>
    ))}
  </div>
)}
    </div>
  );
}

export default ProviderBookings;