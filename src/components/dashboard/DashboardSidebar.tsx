import { NavLink, useLocation } from "react-router-dom";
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
    { label: "Reports", path: "/seeker/reports", icon: "⚑" },
    { label: "Complaints", path: "/seeker/complaints", icon: "✉" },
  ],

  provider: [
    { label: "Overview", path: "/provider/dashboard", icon: "⌂" },
    { label: "Charging Ports", path: "/provider/ports", icon: "ϟ" },
    { label: "Bookings", path: "/provider/bookings", icon: "▤" },
    { label: "Reports", path: "/provider/reports", icon: "⚑" },
    { label: "Complaints", path: "/provider/complaints", icon: "✉" },
  ],

  admin: [
    { label: "Overview", path: "/admin/dashboard", icon: "⌂" },
    { label: "Users", path: "/admin/users", icon: "♙" },
    { label: "Bookings", path: "/admin/bookings", icon: "▤" },
    { label: "Verification", path: "/admin/verification", icon: "✓" },
    { label: "Reports", path: "/admin/reports", icon: "⚑" },
    { label: "Complaints", path: "/admin/complaints", icon: "▤" },
  ],
};

function DashboardSidebar({ role }: DashboardSidebarProps) {
  const location = useLocation();

  const isProviderUsingSeekerWorkspace =
    role === "provider" && location.pathname.startsWith("/seeker");

  const activeWorkspace =
    isProviderUsingSeekerWorkspace ? "seeker" : role;

  const items = navigation[activeWorkspace];

  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-sidebar-brand">
        <img src="/images/avatar.svg" alt="VoltMate" className="brand-logo"/>
        <span className="brand-name">VoltMate</span>
      </div>

      {role === "provider" && (
        <div className="dashboard-workspace-switch">
          <span className="sidebar-section-label">SWITCH WORKSPACE</span>

          <NavLink to={
            isProviderUsingSeekerWorkspace
              ? "/provider/dashboard"
              : "/seeker/dashboard"
          }
          className="dashboard-workspace-switch-link">
          <span>{isProviderUsingSeekerWorkspace ? "ϟ" : "⌕"}</span>
          <span>
            {isProviderUsingSeekerWorkspace ? "Provider Workspace" : "Seeker Workspace"}
          </span>
          <span className="workspace-switch-arrow">→</span>
          </NavLink>
        </div>
      )}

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
        <NavLink to={`/${activeWorkspace}/settings`} className="dashboard-nav-link">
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