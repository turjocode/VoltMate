import { useCallback, useEffect, useState } from "react";
import "./AdminUsers.css";

const API_URL = import.meta.env.VITE_API_URL;

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: "seeker" | "provider" | "admin";
  isActive: boolean;
  createdAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Booking {
  _id: string;
  device: string;
  status: string;
  requestedStartTime: string;
  durationHours: number;
  estimatedCost: number;
  createdAt: string;
  seeker?: { name: string };
  provider?: { user?: { name: string } };
  chargingPort?: { name: string };
}

interface UserDetails {
  user: AdminUser & { updatedAt: string };
  bookings: Booking[];
}

function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] =
    useState<UserDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const token = localStorage.getItem("voltmate_token");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
      });

      if (search.trim()) params.set("search", search.trim());
      if (role) params.set("role", role);
      if (status) params.set("status", status);

      const response = await fetch(
        `${API_URL}/admin/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve users.");
      }

      setUsers(result.data.users);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, role, status, token]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [fetchUsers]);

  const viewUserDetails = async (userId: string) => {
    setDetailsLoading(true);
    setSelectedUser(null);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/users/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve user details.");
      }

      setSelectedUser(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load user details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const toggleUserStatus = async (user: AdminUser) => {
    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} ${user.name}?`
    );

    if (!confirmed) return;

    setActionLoading(user._id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update account status.");
      }

      await fetchUsers();

      if (selectedUser?.user._id === user._id) {
        setSelectedUser({
          ...selectedUser,
          user: {
            ...selectedUser.user,
            isActive: nextStatus,
          },
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update account."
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

  const closeDetails = () => setSelectedUser(null);

  return (
    <div className="admin-users">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>User Management</h1>
          <p>View, search, and manage VoltMate accounts.</p>
        </div>

        <div className="admin-users-total">
          <span>Total registered users</span>
          <strong>{pagination.total}</strong>
        </div>
      </header>

      <section className="admin-users-panel">
        <div className="admin-users-toolbar">
          <input
            type="search"
            placeholder="Search name, email, or phone..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPagination((previous) => ({ ...previous, page: 1 }));
            }}
          />

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPagination((previous) => ({ ...previous, page: 1 }));
            }}
          >
            <option value="">All roles</option>
            <option value="seeker">Seekers</option>
            <option value="provider">Providers</option>
            <option value="admin">Admins</option>
          </select>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPagination((previous) => ({ ...previous, page: 1 }));
            }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && <div className="admin-users-error">{error}</div>}

        {loading ? (
          <div className="admin-users-message">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="admin-users-message">
            No users found matching your search.
          </div>
        ) : (
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="admin-user-identity">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </td>

                    <td>{user.phone || "—"}</td>

                    <td>
                      <span className={`admin-role-badge ${user.role}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status-badge ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          className="admin-view-button"
                          onClick={() => viewUserDetails(user._id)}
                        >
                          View
                        </button>

                        {user.role !== "admin" && (
                          <button
                            className={`admin-toggle-button ${
                              user.isActive ? "deactivate" : "activate"
                            }`}
                            disabled={actionLoading === user._id}
                            onClick={() => toggleUserStatus(user)}
                          >
                            {actionLoading === user._id
                              ? "..."
                              : user.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="admin-users-pagination">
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
        <div className="admin-users-message">Loading user details...</div>
      )}

      {selectedUser && (
        <div className="admin-user-modal-backdrop" onClick={closeDetails}>
          <section
            className="admin-user-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-user-modal-header">
              <div>
                <span className="admin-eyebrow">ACCOUNT DETAILS</span>
                <h2>{selectedUser.user.name}</h2>
              </div>

              <button onClick={closeDetails} aria-label="Close details">
                ×
              </button>
            </div>

            <div className="admin-user-details-grid">
              <div><span>Email</span><strong>{selectedUser.user.email}</strong></div>
              <div><span>Phone</span><strong>{selectedUser.user.phone || "—"}</strong></div>
              <div><span>Role</span><strong>{selectedUser.user.role}</strong></div>
              <div>
                <span>Account status</span>
                <strong>{selectedUser.user.isActive ? "Active" : "Inactive"}</strong>
              </div>
              <div><span>Registered</span><strong>{formatDate(selectedUser.user.createdAt)}</strong></div>
              <div><span>Last updated</span><strong>{formatDate(selectedUser.user.updatedAt)}</strong></div>
            </div>

            <div className="admin-user-bookings">
              <h3>Booking History</h3>

              {selectedUser.bookings.length === 0 ? (
                <p>No booking history available.</p>
              ) : (
                selectedUser.bookings.map((booking) => (
                  <article key={booking._id}>
                    <div>
                      <strong>
                        {booking.chargingPort?.name || booking.device}
                      </strong>
                      <span>{booking.device} · {formatDate(booking.requestedStartTime)}</span>
                    </div>

                    <div>
                      <span className={`admin-status-badge ${booking.status}`}>
                        {booking.status}
                      </span>
                      <strong>৳{booking.estimatedCost}</strong>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;