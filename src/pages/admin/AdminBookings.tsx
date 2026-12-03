import { useCallback, useEffect, useState } from "react";
import "./AdminBookings.css";

const API_URL = import.meta.env.VITE_API_URL;

type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Booking {
  _id: string;
  device: string;
  status: BookingStatus;
  requestedStartTime: string;
  durationHours: number;
  estimatedCost: number;
  seekerNote: string;
  providerNote: string;
  createdAt: string;
  updatedAt?: string;
  seeker?: {
    _id?: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  provider?: {
    _id?: string;
    address?: string;
    description?: string;
    verificationStatus?: string;
    user?: {
      name: string;
      email: string;
      phone?: string;
    } | null;
  } | null;
  chargingPort?: {
    _id?: string;
    name: string;
    connectors?: string[];
    supportedDevices?: string[];
    powerOutput?: number;
    pricePerHour?: number;
    isAvailable?: boolean;
  } | null;
}

function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const token = localStorage.getItem("voltmate_token");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await fetch(
        `${API_URL}/admin/bookings?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve bookings.");
      }

      setBookings(result.data.bookings);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, status, token]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      fetchBookings();
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [fetchBookings]);

  const viewBookingDetails = async (bookingId: string) => {
    setDetailsLoading(true);
    setSelectedBooking(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/bookings/${bookingId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve booking details."
        );
      }

      setSelectedBooking(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load booking details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const closeDetails = () => setSelectedBooking(null);

  return (
    <div className="admin-bookings">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Booking Management</h1>
          <p>Monitor and inspect all VoltMate platform bookings.</p>
        </div>

        <div className="admin-bookings-total">
          <span>Total platform bookings</span>
          <strong>{pagination.total}</strong>
        </div>
      </header>

      <section className="admin-bookings-panel">
        <div className="admin-bookings-toolbar">
          <input
            type="search"
            placeholder="Search seeker, provider, or charging port..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPagination((previous) => ({
                ...previous,
                page: 1,
              }));
            }}
          />

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPagination((previous) => ({
                ...previous,
                page: 1,
              }));
            }}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {error && (
          <div className="admin-bookings-error">{error}</div>
        )}

        {loading ? (
          <div className="admin-bookings-message">
            Loading bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="admin-bookings-message">
            No bookings found matching your search.
          </div>
        ) : (
          <div className="admin-bookings-table-wrapper">
            <table className="admin-bookings-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Seeker</th>
                  <th>Provider</th>
                  <th>Device</th>
                  <th>Requested time</th>
                  <th>Estimated cost</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <div className="admin-booking-identity">
                        <strong>
                          #{booking._id.slice(-7).toUpperCase()}
                        </strong>
                        <span>{formatDate(booking.createdAt)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="admin-booking-identity">
                        <strong>
                          {booking.seeker?.name || "Unavailable"}
                        </strong>
                        <span>{booking.seeker?.email || "—"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="admin-booking-identity">
                        <strong>
                          {booking.provider?.user?.name || "Unavailable"}
                        </strong>
                        <span>
                          {booking.chargingPort?.name || "No port name"}
                        </span>
                      </div>
                    </td>

                    <td className="admin-booking-device">
                      {booking.device}
                    </td>

                    <td>{formatDateTime(booking.requestedStartTime)}</td>

                    <td>৳{booking.estimatedCost}</td>

                    <td>
                      <span
                        className={`admin-booking-status ${booking.status}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-booking-view"
                        onClick={() => viewBookingDetails(booking._id)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="admin-bookings-pagination">
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div>
              <button
                disabled={pagination.page <= 1}
                onClick={() =>
                  setPagination((previous) => ({
                    ...previous,
                    page: previous.page - 1,
                  }))
                }
              >
                Previous
              </button>

              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPagination((previous) => ({
                    ...previous,
                    page: previous.page + 1,
                  }))
                }
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {detailsLoading && (
        <div className="admin-bookings-message">
          Loading booking details...
        </div>
      )}

      {selectedBooking && (
        <div
          className="admin-booking-modal-backdrop"
          onClick={closeDetails}
        >
          <section
            className="admin-booking-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-booking-modal-header">
              <div>
                <span className="admin-eyebrow">
                  BOOKING DETAILS
                </span>
                <h2>
                  #{selectedBooking._id.slice(-7).toUpperCase()}
                </h2>
              </div>

              <button
                onClick={closeDetails}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="admin-booking-details-grid">
              <div>
                <span>Booking status</span>
                <strong className={selectedBooking.status}>
                  {selectedBooking.status}
                </strong>
              </div>

              <div>
                <span>Device</span>
                <strong>{selectedBooking.device}</strong>
              </div>

              <div>
                <span>Requested start</span>
                <strong>
                  {formatDateTime(selectedBooking.requestedStartTime)}
                </strong>
              </div>

              <div>
                <span>Duration</span>
                <strong>{selectedBooking.durationHours} hours</strong>
              </div>

              <div>
                <span>Estimated cost</span>
                <strong>৳{selectedBooking.estimatedCost}</strong>
              </div>

              <div>
                <span>Booking created</span>
                <strong>{formatDate(selectedBooking.createdAt)}</strong>
              </div>

              <div className="full-width">
                <span>Seeker</span>
                <strong>
                  {selectedBooking.seeker?.name || "Unavailable"}
                </strong>
                <small>
                  {selectedBooking.seeker?.email || "—"}
                  {selectedBooking.seeker?.phone
                    ? ` · ${selectedBooking.seeker.phone}`
                    : ""}
                </small>
              </div>

              <div className="full-width">
                <span>Provider</span>
                <strong>
                  {selectedBooking.provider?.user?.name || "Unavailable"}
                </strong>
                <small>
                  {selectedBooking.provider?.user?.email || "—"}
                </small>
              </div>

              <div className="full-width">
                <span>Provider location</span>
                <strong>
                  {selectedBooking.provider?.address || "Not available"}
                </strong>
              </div>

              <div className="full-width">
                <span>Charging port</span>
                <strong>
                  {selectedBooking.chargingPort?.name || "Not available"}
                </strong>
                <small>
                  Connectors:{" "}
                  {selectedBooking.chargingPort?.connectors?.join(", ") || "—"}
                </small>
                <small>
                  Supported devices:{" "}
                  {selectedBooking.chargingPort?.supportedDevices?.join(", ") || "—"}
                </small>
                <small>
                  Power output:{" "}
                  {selectedBooking.chargingPort?.powerOutput ?? "—"} W
                </small>
                <small>
                  Price per hour: ৳
                  {selectedBooking.chargingPort?.pricePerHour ?? "—"}
                </small>
              </div>

              <div className="full-width">
                <span>Seeker note</span>
                <strong>
                  {selectedBooking.seekerNote || "No note provided."}
                </strong>
              </div>

              <div className="full-width">
                <span>Provider note</span>
                <strong>
                  {selectedBooking.providerNote || "No note provided."}
                </strong>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminBookings;