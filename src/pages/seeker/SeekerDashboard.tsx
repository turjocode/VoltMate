import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./SeekerDashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

interface Booking {
  _id: string;
  provider: {
    user: {
      name: string;
    } | null;
    address: string;
  } | null;
  chargingPort: {
    name: string;
  } | null;
  device: string;
  requestedStartTime: string;
  status: string;
}

interface DashboardData {
  statistics: {
    totalBookings: number;
    pendingBookings: number;
    completedBookings: number;
  };
  recentBookings: Booking[];
}

interface UserData {
  name: string;
}

function SeekerDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [userName, setUserName] = useState("User");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("voltmate_token");
      const storedUser = localStorage.getItem("voltmate_user");

      if (storedUser) {
        const user: UserData = JSON.parse(storedUser);
        setUserName(user.name);
      }

      const response = await fetch(`${API_URL}/seekers/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load dashboard");
      }

      setDashboard(result.data);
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

const bookingStats = [
  {
    label: "Total Bookings",
    value: dashboard?.statistics.totalBookings ?? 0,
    change: "All time",
    icon: "▤",
  },
  {
    label: "Pending Requests",
    value: dashboard?.statistics.pendingBookings ?? 0,
    change: "Awaiting confirmation",
    icon: "◷",
  },
  {
    label: "Completed Bookings",
    value: dashboard?.statistics.completedBookings ?? 0,
    change: "Successfully completed",
    icon: "✓",
  },
];

const recentBookings = dashboard?.recentBookings ?? [];
if (loading) {
  return <p>Loading your dashboard...</p>;
}

if (error || !dashboard) {
  return <p>{error || "Dashboard data unavailable"}</p>;
}

  return (
    <div className="seeker-dashboard">

      {/* Welcome */}
      <section className="seeker-welcome">
        <div>
          <span className="seeker-section-eyebrow">
            YOUR PERSONAL DASHBOARD
          </span>

          <h2>Welcome back, {userName}.</h2>

          <p>
            Find nearby charging providers and keep track of your bookings.
          </p>
        </div>

        <Link to="/seeker/providers" className="seeker-primary-button">
          <span>+</span>
          Find a Provider
        </Link>
        <Link to="/seeker/become-provider" className="become-provider-link">Become a Power Provider</Link>
      </section>

      {/* Statistics */}
      <section className="seeker-stats-grid">
        {bookingStats.map((stat) => (
          <article className="seeker-stat-card" key={stat.label}>
            <div className="seeker-stat-top">
              <span className="seeker-stat-label">{stat.label}</span>
              <span className="seeker-stat-icon">{stat.icon}</span>
            </div>

            <strong className="seeker-stat-value">{stat.value}</strong>

            <span className="seeker-stat-description">
              {stat.change}
            </span>
          </article>
        ))}
      </section>

      {/* Quick Action */}
      <section className="seeker-quick-action">
        <div className="seeker-quick-action-content">
          <span className="seeker-section-eyebrow">
            NEED A CHARGE?
          </span>

          <h3>Power up wherever you are.</h3>

          <p>
            Discover nearby people and businesses offering charging
            services compatible with your device.
          </p>

          <Link
            to="/seeker/providers"
            className="seeker-secondary-button"
          >
            Explore Providers <span>→</span>
          </Link>
        </div>

        <div className="seeker-quick-action-decoration">
          <span>ϟ</span>
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="seeker-bookings-section">
        <div className="seeker-section-header">
          <div>
            <span className="seeker-section-eyebrow">
              YOUR ACTIVITY
            </span>
            <h3>Recent Bookings</h3>
          </div>

          <Link to="/seeker/bookings" className="seeker-view-all">
            View all <span>→</span>
          </Link>
        </div>

        <div className="seeker-bookings-table-wrapper">
          <table className="seeker-bookings-table">
            <thead>
              <tr>
                <th>BOOKING</th>
                <th>PROVIDER</th>
                <th>DEVICE</th>
                <th>DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
  {recentBookings.length === 0 ? (
    <tr>
      <td colSpan={5}>No bookings yet.</td>
    </tr>
  ) : (
    recentBookings.map((booking) => (
      <tr key={booking._id}>
        <td>
          <span className="booking-id">
            #{booking._id.slice(-6).toUpperCase()}
          </span>
          <span className="booking-location">
            {booking.provider?.address || "Location unavailable"}
          </span>
        </td>

        <td>
          {booking.provider?.user?.name || "Provider unavailable"}
        </td>

        <td>{booking.device}</td>

        <td>
          {new Date(booking.requestedStartTime).toLocaleDateString(
            "en-GB",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }
          )}
        </td>

        <td>
          <span
            className={`booking-status ${
              booking.status === "accepted"
                ? "confirmed"
                : booking.status
            }`}
          >
            <span className="status-dot" />
            {booking.status === "accepted"
              ? "Confirmed"
              : booking.status.charAt(0).toUpperCase() +
                booking.status.slice(1)}
          </span>
        </td>
      </tr>
    ))
  )}
</tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

export default SeekerDashboard;