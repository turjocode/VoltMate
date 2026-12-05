import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Payment.css";

const API_URL = import.meta.env.VITE_API_URL;

type PaymentMethod = "bkash" | "nagad" | "card";

interface Booking {
  _id: string;
  provider: {
    address: string;
    user?: {
      name: string;
    };
  } | null;
  chargingPort: {
    name: string;
  } | null;
  device: string;
  requestedStartTime: string;
  durationHours: number;
  estimatedCost: number;
  status: "pending" | "accepted" | "rejected" | "cancelled" | "completed";
  paymentStatus: "unpaid" | "simulated_paid";
  paymentMethod: PaymentMethod | null;
  paidAt: string | null;
}

function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("bkash");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [paymentComplete, setPaymentComplete] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/seekers/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load booking");
        }

        const selectedBooking = result.data.find(
          (item: Booking) => item._id === bookingId
        );

        if (!selectedBooking) {
          throw new Error("Booking not found");
        }

        setBooking(selectedBooking);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  const handlePayment = async () => {
    if (!booking || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      const token = localStorage.getItem("voltmate_token");

      const response = await fetch(
        `${API_URL}/seekers/bookings/${booking._id}/pay`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ paymentMethod }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Payment failed");
      }

      setBooking({
        ...booking,
        paymentStatus: "simulated_paid",
        paymentMethod,
        paidAt: result.data.paidAt,
      });

      setPaymentComplete(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p>Loading payment details...</p>;
  }

  if (error && !booking) {
    return <p role="alert">{error}</p>;
  }

  if (!booking) {
    return <p>Booking not found.</p>;
  }

  if (booking.status !== "accepted") {
    return (
      <div className="payment-page">
        <h1>Payment unavailable</h1>
        <p>Only accepted bookings can be paid.</p>
        <button type="button" onClick={() => navigate("/seeker/bookings")}>
          Back to My Bookings
        </button>
      </div>
    );
  }

  if (booking.paymentStatus === "simulated_paid" || paymentComplete) {
    return (
      <div className="payment-page">
        <div className="payment-success">
          <h1>Payment Successful</h1>
          <p>Your simulated payment has been recorded.</p>

          <p>
            <strong>Amount:</strong> ৳{booking.estimatedCost}
          </p>
          <p>
            <strong>Payment Method:</strong>{" "}
            {booking.paymentMethod?.toUpperCase()}
          </p>
          <p>
            <strong>Payment Date:</strong>{" "}
            {booking.paidAt
              ? new Date(booking.paidAt).toLocaleString()
              : "Just now"}
          </p>

          <button
            type="button"
            onClick={() => navigate("/seeker/bookings")}
          >
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-header">
        <h1>Complete Your Payment</h1>
        <p>Review your booking and select a payment method.</p>
      </div>

      <div className="payment-summary">
        <h2>Booking Summary</h2>

        <p>
          <strong>Charging Port:</strong>{" "}
          {booking.chargingPort?.name || "Charging Port"}
        </p>

        <p>
          <strong>Provider:</strong>{" "}
          {booking.provider?.user?.name || "Provider"}
        </p>

        <p>
          <strong>Location:</strong>{" "}
          {booking.provider?.address || "Unavailable"}
        </p>

        <p>
          <strong>Device:</strong> {booking.device}
        </p>

        <p>
          <strong>Start Time:</strong>{" "}
          {new Date(booking.requestedStartTime).toLocaleString()}
        </p>

        <p>
          <strong>Duration:</strong> {booking.durationHours} hours
        </p>

        <h3>Total Amount: ৳{booking.estimatedCost}</h3>
      </div>

      <div className="payment-methods">
        <h2>Select Payment Method</h2>

        <label>
          <input
            type="radio"
            name="paymentMethod"
            value="bkash"
            checked={paymentMethod === "bkash"}
            onChange={() => setPaymentMethod("bkash")}
          />
          bKash
        </label>

        <label>
          <input
            type="radio"
            name="paymentMethod"
            value="nagad"
            checked={paymentMethod === "nagad"}
            onChange={() => setPaymentMethod("nagad")}
          />
          Nagad
        </label>

        <label>
          <input
            type="radio"
            name="paymentMethod"
            value="card"
            checked={paymentMethod === "card"}
            onChange={() => setPaymentMethod("card")}
          />
          Card
        </label>
      </div>

      <div className="payment-notice">
        <p>
          This is a simulated payment for demonstration purposes.
          No real money will be charged, and no payment credentials
          are required.
        </p>
      </div>

      {error && <p role="alert">{error}</p>}

      <button
        type="button"
        onClick={handlePayment}
        disabled={submitting}
      >
        {submitting
          ? "Processing..."
          : `Confirm Payment — ৳${booking.estimatedCost}`}
      </button>

      <button
        type="button"
        onClick={() => navigate("/seeker/bookings")}
        disabled={submitting}
      >
        Cancel
      </button>
    </div>
  );
}

export default Payment;