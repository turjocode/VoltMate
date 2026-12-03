import { useCallback, useEffect, useState } from "react";
import "./AdminVerification.css";

const API_URL = import.meta.env.VITE_API_URL;

type VerificationStatus = "pending" | "approved" | "rejected";

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ProviderUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

interface ChargingPort {
  _id: string;
  name: string;
  connectors: string[];
  supportedDevices: string[];
  powerOutput: number;
  pricePerHour: number;
  isAvailable: boolean;
}

interface VerificationRecord {
  status: "approved" | "rejected";
  reviewedBy: {
    _id: string;
    name: string;
    email: string;
  };
  reviewedAt: string;
}

interface ProviderApplication {
  _id: string;
  user: ProviderUser;
  description: string;
  address: string;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  serviceRadius: number;
  verificationStatus: VerificationStatus;
  isAvailable: boolean;
  createdAt: string;
  chargingPorts: ChargingPort[];
}

interface VerificationHistory {
  verificationStatus: VerificationStatus;
  verificationHistory: VerificationRecord[];
}

function AdminVerification() {
  const [providers, setProviders] = useState<ProviderApplication[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VerificationStatus | "">("pending");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [selectedProvider, setSelectedProvider] =
    useState<ProviderApplication | null>(null);

  const [history, setHistory] = useState<VerificationHistory | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const token = localStorage.getItem("voltmate_token");

  const fetchProviders = useCallback(async () => {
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
        `${API_URL}/admin/providers?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve provider applications."
        );
      }

      setProviders(result.data.providers);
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
      fetchProviders();
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [fetchProviders]);

  const openProviderDetails = (provider: ProviderApplication) => {
    setSelectedProvider(provider);
    setHistory(null);
    fetchVerificationHistory(provider._id);
  };

  const fetchVerificationHistory = async (providerId: string) => {
    setHistoryLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/admin/providers/${providerId}/verification-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve verification history."
        );
      }

      setHistory(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load verification history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const updateVerification = async (
    provider: ProviderApplication,
    nextStatus: "approved" | "rejected"
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus} ${provider.user.name}'s provider application?`
    );

    if (!confirmed) return;

    setActionLoading(provider._id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/providers/${provider._id}/verification`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            verificationStatus: nextStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update provider verification."
        );
      }

      await fetchProviders();

      if (selectedProvider?._id === provider._id) {
        setSelectedProvider({
          ...selectedProvider,
          verificationStatus: nextStatus,
        });

        await fetchVerificationHistory(provider._id);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update provider verification."
      );
    } finally {
      setActionLoading(null);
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

  const closeDetails = () => {
    setSelectedProvider(null);
    setHistory(null);
  };

  return (
    <div className="admin-verification">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Provider Verification</h1>
          <p>Review provider applications and manage verification decisions.</p>
        </div>

        <div className="admin-verification-total">
          <span>Applications found</span>
          <strong>{pagination.total}</strong>
        </div>
      </header>

      <section className="admin-verification-panel">
        <div className="admin-verification-toolbar">
          <input
            type="search"
            placeholder="Search provider name, email, or phone..."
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
              setStatus(event.target.value as VerificationStatus | "");
              setPagination((previous) => ({
                ...previous,
                page: 1,
              }));
            }}
          >
            <option value="">All applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {error && <div className="admin-verification-error">{error}</div>}

        {loading ? (
          <div className="admin-verification-message">
            Loading provider applications...
          </div>
        ) : providers.length === 0 ? (
          <div className="admin-verification-message">
            No provider applications found.
          </div>
        ) : (
          <div className="admin-verification-table-wrapper">
            <table className="admin-verification-table">
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Location</th>
                  <th>Charging Ports</th>
                  <th>Verification</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {providers.map((provider) => (
                  <tr key={provider._id}>
                    <td>
                      <div className="admin-provider-identity">
                        <strong>{provider.user?.name || "Unknown user"}</strong>
                        <span>{provider.user?.email || "—"}</span>
                        <span>{provider.user?.phone || "No phone"}</span>
                      </div>
                    </td>

                    <td>
                      <span className="admin-provider-address">
                        {provider.address}
                      </span>
                    </td>

                    <td>{provider.chargingPorts?.length ?? 0}</td>

                    <td>
                      <span
                        className={`admin-verification-badge ${provider.verificationStatus}`}
                      >
                        {provider.verificationStatus}
                      </span>
                    </td>

                    <td>{formatDate(provider.createdAt)}</td>

                    <td>
                      <div className="admin-verification-actions">
                        <button
                          className="admin-verification-view"
                          onClick={() => openProviderDetails(provider)}
                        >
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="admin-verification-pagination">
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

      {selectedProvider && (
        <div
          className="admin-verification-modal-backdrop"
          onClick={closeDetails}
        >
          <section
            className="admin-verification-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-verification-modal-header">
              <div>
                <span className="admin-eyebrow">PROVIDER APPLICATION</span>
                <h2>{selectedProvider.user?.name || "Provider details"}</h2>
              </div>

              <button onClick={closeDetails} aria-label="Close details">
                ×
              </button>
            </div>

            <div className="admin-verification-details-grid">
              <div>
                <span>Email</span>
                <strong>{selectedProvider.user?.email || "—"}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{selectedProvider.user?.phone || "—"}</strong>
              </div>

              <div>
                <span>Account status</span>
                <strong>
                  {selectedProvider.user?.isActive ? "Active" : "Inactive"}
                </strong>
              </div>

              <div>
                <span>Application date</span>
                <strong>{formatDate(selectedProvider.createdAt)}</strong>
              </div>

              <div>
                <span>Verification status</span>
                <strong className={selectedProvider.verificationStatus}>
                  {selectedProvider.verificationStatus}
                </strong>
              </div>

              <div>
                <span>Service radius</span>
                <strong>{selectedProvider.serviceRadius} km</strong>
              </div>

              <div className="full-width">
                <span>Service address</span>
                <strong>{selectedProvider.address}</strong>
              </div>

              <div className="full-width">
                <span>Description</span>
                <strong>
                  {selectedProvider.description || "No description provided."}
                </strong>
              </div>
            </div>

            <div className="admin-verification-ports">
              <h3>Charging Ports</h3>

              {selectedProvider.chargingPorts.length === 0 ? (
                <p>No charging ports registered.</p>
              ) : (
                selectedProvider.chargingPorts.map((port) => (
                  <article key={port._id}>
                    <div>
                      <strong>{port.name}</strong>
                      <span>
                        {port.connectors.join(", ")}
                      </span>
                      <span>
                        Supports: {port.supportedDevices.join(", ")}
                      </span>
                    </div>

                    <div>
                      <strong>{port.powerOutput} W</strong>
                      <span>৳{port.pricePerHour}/hour</span>
                      <span>
                        {port.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="admin-verification-history">
              <h3>Verification History</h3>

              {historyLoading ? (
                <p>Loading verification history...</p>
              ) : !history || !history.verificationHistory?.length ? (
                <p>No previous verification decisions.</p>
              ) : (
                (history.verificationHistory ?? []).map((record, index) => (
                  <article key={`${record.reviewedAt}-${index}`}>
                    <div>
                      <span
                        className={`admin-verification-badge ${record.status}`}
                      >
                        {record.status}
                      </span>
                      <strong>{record.reviewedBy?.name || "Admin"}</strong>
                      <span>{record.reviewedBy?.email || "—"}</span>
                    </div>

                    <time>{formatDateTime(record.reviewedAt)}</time>
                  </article>
                ))
              )}
            </div>

            {selectedProvider.verificationStatus === "pending" && (
              <div className="admin-verification-decision">
                <button
                  className="admin-approve-button"
                  disabled={actionLoading === selectedProvider._id}
                  onClick={() =>
                    updateVerification(selectedProvider, "approved")
                  }
                >
                  {actionLoading === selectedProvider._id
                    ? "Processing..."
                    : "Approve Application"}
                </button>

                <button
                  className="admin-reject-button"
                  disabled={actionLoading === selectedProvider._id}
                  onClick={() =>
                    updateVerification(selectedProvider, "rejected")
                  }
                >
                  {actionLoading === selectedProvider._id
                    ? "Processing..."
                    : "Reject Application"}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminVerification;