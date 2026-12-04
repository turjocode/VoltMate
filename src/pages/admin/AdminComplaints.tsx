import { useCallback, useEffect, useState } from "react";
import "./AdminComplaints.css";

const API_URL = import.meta.env.VITE_API_URL;

type ComplaintStatus = "pending" | "reviewing" | "resolved" | "dismissed";

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Complaint {
  _id: string;
  category: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminNote: string;
  createdAt: string;
  updatedAt?: string;
  user?: {
    _id?: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  reviewedBy?: {
    name: string;
  } | null;
  reviewedAt?: string;
}

function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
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

  const [selectedComplaint, setSelectedComplaint] =
    useState<Complaint | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatedStatus, setUpdatedStatus] =
    useState<ComplaintStatus>("pending");
  const [adminNote, setAdminNote] = useState("");

  const token = localStorage.getItem("voltmate_token");

  const fetchComplaints = useCallback(async () => {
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
        `${API_URL}/admin/complaints?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve complaints.");
      }

      setComplaints(result.data.complaints);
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
    const timeout = window.setTimeout(fetchComplaints, 300);
    return () => window.clearTimeout(timeout);
  }, [fetchComplaints]);

  const viewComplaintDetails = async (complaintId: string) => {
    setDetailsLoading(true);
    setSelectedComplaint(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/complaints/${complaintId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve complaint.");
      }

      setSelectedComplaint(result.data);
      setUpdatedStatus(result.data.status);
      setAdminNote(result.data.adminNote || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load complaint details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const updateComplaint = async () => {
    if (!selectedComplaint) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/complaints/${selectedComplaint._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: updatedStatus,
            adminNote: adminNote.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update complaint.");
      }

      setSelectedComplaint((previous) =>
        previous
          ? {
              ...previous,
              status: updatedStatus,
              adminNote: adminNote.trim(),
            }
          : null
      );

      await fetchComplaints();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update complaint."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatLabel = (value?: string) => {
    if (!value) return "—";

    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const closeDetails = () => setSelectedComplaint(null);

  return (
    <div className="admin-complaints">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Complaint Management</h1>
          <p>Review support complaints submitted by VoltMate users.</p>
        </div>

        <div className="admin-complaints-total">
          <span>Total platform complaints</span>
          <strong>{pagination.total}</strong>
        </div>
      </header>

      <section className="admin-complaints-panel">
        <div className="admin-complaints-toolbar">
          <input
            type="search"
            placeholder="Search user, subject, or description..."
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
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>

        {error && <div className="admin-complaints-error">{error}</div>}

        {loading ? (
          <div className="admin-complaints-message">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="admin-complaints-message">
            No complaints found matching your search.
          </div>
        ) : (
          <div className="admin-complaints-table-wrapper">
            <table className="admin-complaints-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Submitted by</th>
                  <th>Category</th>
                  <th>Subject</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>
                      <div className="admin-complaint-identity">
                        <strong>
                          #{complaint._id.slice(-7).toUpperCase()}
                        </strong>
                        <span>Support complaint</span>
                      </div>
                    </td>

                    <td>
                      <div className="admin-complaint-identity">
                        <strong>{complaint.user?.name || "Unavailable"}</strong>
                        <span>{complaint.user?.email || "—"}</span>
                      </div>
                    </td>

                    <td>{formatLabel(complaint.category)}</td>

                    <td>
                      <div className="admin-complaint-identity">
                        <strong>{complaint.subject}</strong>
                      </div>
                    </td>

                    <td>{formatDate(complaint.createdAt)}</td>

                    <td>
                      <span
                        className={`admin-complaint-status ${complaint.status}`}
                      >
                        {formatLabel(complaint.status)}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-complaint-view"
                        onClick={() => viewComplaintDetails(complaint._id)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="admin-complaints-pagination">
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
        <div className="admin-complaints-message">
          Loading complaint details...
        </div>
      )}

      {selectedComplaint && (
        <div
          className="admin-complaint-modal-backdrop"
          onClick={closeDetails}
        >
          <section
            className="admin-complaint-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-complaint-modal-header">
              <div>
                <span className="admin-eyebrow">COMPLAINT DETAILS</span>
                <h2>
                  #{selectedComplaint._id.slice(-7).toUpperCase()}
                </h2>
              </div>

              <button onClick={closeDetails} aria-label="Close details">
                ×
              </button>
            </div>

            <div className="admin-complaint-details-grid">
              <div>
                <span>Complaint status</span>
                <strong className={selectedComplaint.status}>
                  {formatLabel(selectedComplaint.status)}
                </strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{formatLabel(selectedComplaint.category)}</strong>
              </div>

              <div>
                <span>Submitted</span>
                <strong>{formatDateTime(selectedComplaint.createdAt)}</strong>
              </div>

              <div>
                <span>Last reviewed</span>
                <strong>{formatDateTime(selectedComplaint.reviewedAt)}</strong>
              </div>

              <div className="full-width">
                <span>Submitted by</span>
                <strong>{selectedComplaint.user?.name || "Unavailable"}</strong>
                <small>{selectedComplaint.user?.email || "—"}</small>
                <small>{selectedComplaint.user?.phone || ""}</small>
              </div>

              <div className="full-width">
                <span>Subject</span>
                <strong>{selectedComplaint.subject}</strong>
              </div>

              <div className="full-width">
                <span>Description</span>
                <p>{selectedComplaint.description}</p>
              </div>

              <div className="full-width admin-complaint-review-form">
                <label htmlFor="complaint-status">Update status</label>
                <select
                  id="complaint-status"
                  value={updatedStatus}
                  onChange={(event) =>
                    setUpdatedStatus(event.target.value as ComplaintStatus)
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                </select>

                <label htmlFor="complaint-admin-note">
                  Internal admin note
                </label>
                <textarea
                  id="complaint-admin-note"
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                  maxLength={2000}
                  rows={4}
                  placeholder="Add an internal note. This is not visible to the submitting user."
                />

                <small>
                  {adminNote.length}/2000 characters. Only administrators can
                  see this note.
                </small>

                <button
                  className="admin-complaint-save"
                  onClick={updateComplaint}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminComplaints;