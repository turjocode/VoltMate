import { NavLink } from "react-router-dom";
import "./DashboardSidebar.css";

type DashboardRole = "seeker" | "provider" | "admin";

interface DashboardSidebarProps {
  role: DashboardRole;
}

const navigation = {
  seeker: [
    { label: "Overview", path: "/seeker/dashboard", icon: "⌂" },
    { label: "Find Providers", path: "/seeker/providers", icon: "⌕" },
    { label: "My Bookings", path: "/seeker/bookings", icon: "▤" },
    { label: "History", path: "/seeker/history", icon: "◷" },
  ],

  provider: [
    { label: "Overview", path: "/provider/dashboard", icon: "⌂" },
    { label: "Charging Ports", path: "/provider/ports", icon: "ϟ" },
    { label: "Availability", path: "/provider/availability", icon: "◷" },
    { label: "Bookings", path: "/provider/bookings", icon: "▤" },
  ],

  admin: [
    { label: "Overview", path: "/admin/dashboard", icon: "⌂" },
    { label: "Users", path: "/admin/users", icon: "♙" },
    { label: "Verification", path: "/admin/verification", icon: "✓" },
    { label: "Reports", path: "/admin/reports", icon: "⚑" },
    { label: "Complaints", path: "/admin/complaints", icon: "▤" },
  ],
};

function DashboardSidebar({ role }: DashboardSidebarProps) {
  const items = navigation[role];

  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-sidebar-brand">
        <span className="brand-mark">V</span>
        <span className="brand-name">VoltMate</span>
      </div>

      <div className="dashboard-sidebar-section">
        <span className="sidebar-section-label">WORKSPACE</span>

        <nav className="dashboard-navigation">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `dashboard-nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="dashboard-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="dashboard-sidebar-bottom">
        <NavLink to={`/${role}/settings`} className="dashboard-nav-link">
          <span className="dashboard-nav-icon">⚙</span>
          <span>Settings</span>
        </NavLink>

        <NavLink to="/" className="dashboard-nav-link">
          <span className="dashboard-nav-icon">↗</span>
          <span>Back to Website</span>
        </NavLink>
      </div>
    </aside>
  );
}

export default DashboardSidebar;