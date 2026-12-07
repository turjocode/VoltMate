import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import "./Reports.css";

const API_URL = import.meta.env.VITE_API_URL;

type Booking = {
  _id: string;
  device?: string;
  status: string;
  requestedStartTime: string;
};

type Report = {
  _id: string;
  reason: string;
  description: string;
  status: "pending" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
  reportedUser?: { name: string };
  booking?: {
    device?: string;
    status?: string;
    requestedStartTime?: string;
  };
};

const reportReasons = [
  { value: "harassment", label: "Harassment" },
  { value: "fraud_suspicion", label: "Suspected fraud" },
  { value: "unsafe_behavior", label: "Unsafe behavior" },
  { value: "inappropriate_behavior", label: "Inappropriate behavior" },
  { value: "fake_profile", label: "Fake profile" },
  { value: "booking_issue", label: "Booking issue" },
  { value: "other", label: "Other" },
];

function getStatusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(date: string) {
  return new Date(date).toLocaleString();
}

export default function Reports() {
  const location = useLocation();
  const isProvider = location.pathname.startsWith("/provider");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [bookingId, setBookingId] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("voltmate_token");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const bookingEndpoint = isProvider
        ? "/providers/bookings"
        : "/seekers/bookings";

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [bookingResponse, reportResponse] = await Promise.all([
        fetch(`${API_URL}${bookingEndpoint}`, { headers }),
        fetch(`${API_URL}/reports/my`, { headers }),
      ]);

      const bookingResult = await bookingResponse.json();
      const reportResult = await reportResponse.json();

      if (!bookingResponse.ok || !bookingResult.success) {
        throw new Error(bookingResult.message || "Failed to load bookings.");
      }

      if (!reportResponse.ok || !reportResult.success) {
        throw new Error(reportResult.message || "Failed to load reports.");
      }

      setBookings(bookingResult.data || []);
      setReports(reportResult.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load report data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isProvider]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!bookingId || !reason || description.trim().length < 10) {
      setError("Select a booking and reason, and provide at least 10 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId,
          reason,
          description: description.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit report.");
      }

      setSuccess("Your report has been submitted successfully.");
      setBookingId("");
      setReason("");
      setDescription("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="support-page">
      <div className="support-page-header">
        <div>
          <span className="support-eyebrow">SAFETY & SUPPORT</span>
          <h1>Report an Issue</h1>
          <p>
            Report suspicious, inappropriate, or unsafe behavior related to a
            VoltMate booking.
          </p>
        </div>
      </div>

      <div className="support-content-grid">
        <section className="support-card">
          <div className="support-card-heading">
            <h2>Submit a Report</h2>
            <p>Provide accurate details so our team can review the incident.</p>
          </div>

          <form className="support-form" onSubmit={handleSubmit}>
            <label htmlFor="report-booking">Related booking</label>
            <select
              id="report-booking"
              value={bookingId}
              onChange={(event) => setBookingId(event.target.value)}
              required
            >
              <option value="">Select a booking</option>
              {bookings.map((booking) => (
                <option key={booking._id} value={booking._id}>
                  {(booking.device || "Device") +
                    " — " +
                    new Date(booking.requestedStartTime).toLocaleDateString() +
                    " (" +
                    booking.status +
                    ")"}
                </option>
              ))}
            </select>

            {bookings.length === 0 && !loading && (
              <small className="support-field-note">
                No bookings are available to report.
              </small>
            )}

            <label htmlFor="report-reason">Reason</label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
            >
              <option value="">Select a reason</option>
              {reportReasons.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <label htmlFor="report-description">Description</label>
            <textarea
              id="report-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what happened. Include relevant details..."
              rows={6}
              minLength={10}
              maxLength={2000}
              required
            />
            <small className="support-character-count">
              {description.length}/2000 characters
            </small>

            {error && <div className="support-message error">{error}</div>}
            {success && (
              <div className="support-message success">{success}</div>
            )}

            <button
              className="support-submit-button"
              type="submit"
              disabled={submitting || bookings.length === 0}
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </form>
        </section>

        <section className="support-card support-history-card">
          <div className="support-card-heading">
            <h2>My Reports</h2>
            <p>Track the reports you have submitted.</p>
          </div>

          {loading ? (
            <p className="support-empty-state">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="support-empty-state">
              You have not submitted any reports yet.
            </p>
          ) : (
            <div className="support-submission-list">
              {reports.map((report) => (
                <article className="support-submission" key={report._id}>
                  <div className="support-submission-top">
                    <span className="support-submission-type">
                      {reportReasons.find((item) => item.value === report.reason)
                        ?.label || report.reason}
                    </span>
                    <span
                      className={`support-status-badge ${report.status}`}
                    >
                      {getStatusLabel(report.status)}
                    </span>
                  </div>

                  <p className="support-submission-description">
                    {report.description}
                  </p>

                  {report.booking && (
                    <small className="support-submission-detail">
                      Booking: {report.booking.device || "Device"} ·{" "}
                      {report.booking.status || "Status unavailable"}
                    </small>
                  )}

                  <small className="support-submission-date">
                    Submitted {formatDate(report.createdAt)}
                  </small>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}