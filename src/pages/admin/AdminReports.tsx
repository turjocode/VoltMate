import { useCallback, useEffect, useState } from "react";
import "./AdminReports.css";

const API_URL = import.meta.env.VITE_API_URL;

type ReportStatus = "pending" | "reviewing" | "resolved" | "dismissed";

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Report {
  _id: string;
  reason: string;
  description: string;
  status: ReportStatus;
  adminNote: string;
  createdAt: string;
  updatedAt?: string;
  reporter?: {
    _id?: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  reportedUser?: {
    _id?: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  booking?: {
    _id?: string;
    device?: string;
    status?: string;
    requestedStartTime?: string;
    estimatedCost?: number;
  } | null;
  reviewedBy?: {
    name: string;
  } | null;
  reviewedAt?: string;
}

function AdminReports() {
  const [reports, setReports] = useState<Report[]>([]);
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

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatedStatus, setUpdatedStatus] =
    useState<ReportStatus>("pending");
  const [adminNote, setAdminNote] = useState("");

  const token = localStorage.getItem("voltmate_token");

  const fetchReports = useCallback(async () => {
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
        `${API_URL}/admin/reports?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve reports.");
      }

      setReports(result.data.reports);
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
    const timeout = window.setTimeout(fetchReports, 300);
    return () => window.clearTimeout(timeout);
  }, [fetchReports]);

  const viewReportDetails = async (reportId: string) => {
    setDetailsLoading(true);
    setSelectedReport(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/reports/${reportId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve report.");
      }

      setSelectedReport(result.data);
      setUpdatedStatus(result.data.status);
      setAdminNote(result.data.adminNote || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load report details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const updateReport = async () => {
    if (!selectedReport) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/reports/${selectedReport._id}`,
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
        throw new Error(result.message || "Failed to update report.");
      }

      setSelectedReport((previous) =>
        previous
          ? {
              ...previous,
              status: updatedStatus,
              adminNote: adminNote.trim(),
            }
          : null
      );

      await fetchReports();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update report."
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

  const closeDetails = () => setSelectedReport(null);

  return (
    <div className="admin-reports">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Report Management</h1>
          <p>Review reports submitted by VoltMate users.</p>
        </div>

        <div className="admin-reports-total">
          <span>Total platform reports</span>
          <strong>{pagination.total}</strong>
        </div>
      </header>

      <section className="admin-reports-panel">
        <div className="admin-reports-toolbar">
          <input
            type="search"
            placeholder="Search reporter, reported user, or description..."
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

        {error && <div className="admin-reports-error">{error}</div>}

        {loading ? (
          <div className="admin-reports-message">Loading reports...</div>
        ) : reports.length === 0 ? (
          <div className="admin-reports-message">
            No reports found matching your search.
          </div>
        ) : (
          <div className="admin-reports-table-wrapper">
            <table className="admin-reports-table">
              <thead>
                <tr>
                  <th>Report</th>
                  <th>Reporter</th>
                  <th>Reported user</th>
                  <th>Reason</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report._id}>
                    <td>
                      <div className="admin-report-identity">
                        <strong>
                          #{report._id.slice(-7).toUpperCase()}
                        </strong>
                        <span>{report.booking ? "Booking related" : "User related"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="admin-report-identity">
                        <strong>{report.reporter?.name || "Unavailable"}</strong>
                        <span>{report.reporter?.email || "—"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="admin-report-identity">
                        <strong>{report.reportedUser?.name || "—"}</strong>
                        <span>{report.reportedUser?.email || "—"}</span>
                      </div>
                    </td>

                    <td>{formatLabel(report.reason)}</td>

                    <td>{formatDate(report.createdAt)}</td>

                    <td>
                      <span className={`admin-report-status ${report.status}`}>
                        {formatLabel(report.status)}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-report-view"
                        onClick={() => viewReportDetails(report._id)}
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
          <div className="admin-reports-pagination">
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
        <div className="admin-reports-message">
          Loading report details...
        </div>
      )}

      {selectedReport && (
        <div
          className="admin-report-modal-backdrop"
          onClick={closeDetails}
        >
          <section
            className="admin-report-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-report-modal-header">
              <div>
                <span className="admin-eyebrow">REPORT DETAILS</span>
                <h2>#{selectedReport._id.slice(-7).toUpperCase()}</h2>
              </div>

              <button onClick={closeDetails} aria-label="Close details">
                ×
              </button>
            </div>

            <div className="admin-report-details-grid">
              <div>
                <span>Report status</span>
                <strong className={selectedReport.status}>
                  {formatLabel(selectedReport.status)}
                </strong>
              </div>

              <div>
                <span>Reason</span>
                <strong>{formatLabel(selectedReport.reason)}</strong>
              </div>

              <div>
                <span>Submitted</span>
                <strong>{formatDateTime(selectedReport.createdAt)}</strong>
              </div>

              <div>
                <span>Last reviewed</span>
                <strong>{formatDateTime(selectedReport.reviewedAt)}</strong>
              </div>

              <div className="full-width">
                <span>Reporter</span>
                <strong>{selectedReport.reporter?.name || "Unavailable"}</strong>
                <small>{selectedReport.reporter?.email || "—"}</small>
                <small>{selectedReport.reporter?.phone || ""}</small>
              </div>

              <div className="full-width">
                <span>Reported user</span>
                <strong>
                  {selectedReport.reportedUser?.name || "Not specified"}
                </strong>
                <small>{selectedReport.reportedUser?.email || "—"}</small>
                <small>{selectedReport.reportedUser?.phone || ""}</small>
              </div>

              {selectedReport.booking && (
                <div className="full-width">
                  <span>Related booking</span>
                  <strong>
                    #{selectedReport.booking._id?.slice(-7).toUpperCase()}
                  </strong>
                  <small>
                    Device: {formatLabel(selectedReport.booking.device)}
                  </small>
                  <small>
                    Booking status: {formatLabel(selectedReport.booking.status)}
                  </small>
                  <small>
                    Requested: {formatDateTime(selectedReport.booking.requestedStartTime)}
                  </small>
                  <small>
                    Estimated cost: ৳{selectedReport.booking.estimatedCost ?? "—"}
                  </small>
                </div>
              )}

              <div className="full-width">
                <span>Report description</span>
                <p>{selectedReport.description}</p>
              </div>

              <div className="full-width admin-report-review-form">
                <label htmlFor="report-status">Update status</label>
                <select
                  id="report-status"
                  value={updatedStatus}
                  onChange={(event) =>
                    setUpdatedStatus(event.target.value as ReportStatus)
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                </select>

                <label htmlFor="report-admin-note">
                  Internal admin note
                </label>
                <textarea
                  id="report-admin-note"
                  value={adminNote}
                  onChange={(event) => setAdminNote(event.target.value)}
                  maxLength={2000}
                  rows={4}
                  placeholder="Add an internal note. This is not visible to the reporting user."
                />

                <small>
                  {adminNote.length}/2000 characters. Only administrators can
                  see this note.
                </small>

                <button
                  className="admin-report-save"
                  onClick={updateReport}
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

export default AdminReports;