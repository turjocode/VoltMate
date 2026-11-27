import { Link } from "react-router-dom";
import "./SeekerDashboard.css";

const bookingStats = [
  {
    label: "Total Bookings",
    value: "12",
    change: "All time",
    icon: "▤",
  },
  {
    label: "Pending Requests",
    value: "02",
    change: "Awaiting confirmation",
    icon: "◷",
  },
  {
    label: "Completed Bookings",
    value: "08",
    change: "Successfully completed",
    icon: "✓",
  },
];

const recentBookings = [
  {
    id: "#VM-1024",
    provider: "Rahim Ahmed",
    location: "Dhanmondi, Dhaka",
    date: "Nov 26, 2026",
    device: "Smartphone",
    status: "Confirmed",
  },
  {
    id: "#VM-1023",
    provider: "Nusrat Jahan",
    location: "Gulshan, Dhaka",
    date: "Nov 24, 2026",
    device: "Laptop",
    status: "Completed",
  },
  {
    id: "#VM-1022",
    provider: "Tanvir Hasan",
    location: "Uttara, Dhaka",
    date: "Nov 22, 2026",
    device: "Smartphone",
    status: "Pending",
  },
];

function SeekerDashboard() {
  return (
    <div className="seeker-dashboard">

      {/* Welcome */}
      <section className="seeker-welcome">
        <div>
          <span className="seeker-section-eyebrow">
            YOUR PERSONAL DASHBOARD
          </span>

          <h2>Welcome back, User.</h2>

          <p>
            Find nearby charging providers and keep track of your bookings.
          </p>
        </div>

        <Link to="/seeker/providers" className="seeker-primary-button">
          <span>+</span>
          Find a Provider
        </Link>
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
              {recentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <span className="booking-id">{booking.id}</span>
                    <span className="booking-location">
                      {booking.location}
                    </span>
                  </td>

                  <td>{booking.provider}</td>

                  <td>{booking.device}</td>

                  <td>{booking.date}</td>

                  <td>
                    <span
                      className={`booking-status ${booking.status.toLowerCase()}`}
                    >
                      <span className="status-dot" />
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

export default SeekerDashboard;