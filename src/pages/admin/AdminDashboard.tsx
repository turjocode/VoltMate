import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

interface DashboardStats {
  users: {
    total: number;
    seekers: number;
    providers: number;
    admins: number;
    active: number;
    inactive: number;
  };
  providerVerification: {
    pending: number;
    approved: number;
    rejected: number;
  };
  bookings: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
    cancelled: number;
    completed: number;
    estimatedBookingValue: number;
  };
  chargingPorts: {
    total: number;
    available: number;
    unavailable: number;
  };
}

function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/admin/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load admin dashboard"
          );
        }

        setStats(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 2,
    }).format(amount);

  if (loading) {
    return <div className="admin-dashboard-message">Loading dashboard...</div>;
  }

  if (error || !stats) {
    return (
      <div className="admin-dashboard-message" role="alert">
        {error || "Dashboard data unavailable"}
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Admin Dashboard</h1>
          <p>Overview of VoltMate platform activity and performance.</p>
        </div>
      </header>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Platform Overview</h2>
          <span>Users and accounts</span>
        </div>

        <div className="admin-statistics">
          <div className="admin-stat-card">
            <span>Total Users</span>
            <h3>{stats.users.total}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Seekers</span>
            <h3>{stats.users.seekers}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Providers</span>
            <h3>{stats.users.providers}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Active Accounts</span>
            <h3>{stats.users.active}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Inactive Accounts</span>
            <h3>{stats.users.inactive}</h3>
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Provider Verification</h2>
          <span>Provider application status</span>
        </div>

        <div className="admin-statistics">
          <div className="admin-stat-card">
            <span>Pending</span>
            <h3>{stats.providerVerification.pending}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Approved</span>
            <h3>{stats.providerVerification.approved}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Rejected</span>
            <h3>{stats.providerVerification.rejected}</h3>
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Booking Statistics</h2>
          <span>Platform-wide booking activity</span>
        </div>

        <div className="admin-statistics">
          <div className="admin-stat-card">
            <span>Total Bookings</span>
            <h3>{stats.bookings.total}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Pending</span>
            <h3>{stats.bookings.pending}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Accepted</span>
            <h3>{stats.bookings.accepted}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Completed</span>
            <h3>{stats.bookings.completed}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Rejected</span>
            <h3>{stats.bookings.rejected}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Cancelled</span>
            <h3>{stats.bookings.cancelled}</h3>
          </div>
        </div>

        <div className="admin-highlight-card">
          <span>Estimated Booking Value</span>
          <h3>{formatCurrency(stats.bookings.estimatedBookingValue)}</h3>
          <p>This is estimated booking value, not collected revenue.</p>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Charging Infrastructure</h2>
          <span>Registered charging ports</span>
        </div>

        <div className="admin-statistics">
          <div className="admin-stat-card">
            <span>Total Ports</span>
            <h3>{stats.chargingPorts.total}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Available Ports</span>
            <h3>{stats.chargingPorts.available}</h3>
          </div>

          <div className="admin-stat-card">
            <span>Unavailable Ports</span>
            <h3>{stats.chargingPorts.unavailable}</h3>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;