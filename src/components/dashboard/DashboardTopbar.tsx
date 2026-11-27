import { useState } from "react";
import "./DashboardTopbar.css";

type DashboardRole = "seeker" | "provider" | "admin";

interface DashboardTopbarProps {
  role: DashboardRole;
}

const roleLabels: Record<DashboardRole, string> = {
  seeker: "Power Seeker",
  provider: "Power Provider",
  admin: "Administrator",
};

function DashboardTopbar({ role }: DashboardTopbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="dashboard-topbar">
      <div className="topbar-left">
        <div className="topbar-heading">
          <span className="topbar-eyebrow">WORKSPACE</span>
          <h1>{roleLabels[role]} Dashboard</h1>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="topbar-icon-button"
          aria-label="Notifications"
        >
          <span>♧</span>
          <span className="notification-indicator" />
        </button>

        <div className="topbar-profile-wrapper">
          <button
            type="button"
            className="topbar-profile"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
          >
            <span className="profile-avatar">U</span>

            <span className="profile-info">
              <span className="profile-name">User Name</span>
              <span className="profile-role">{roleLabels[role]}</span>
            </span>

            <span className="profile-chevron">⌄</span>
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <button type="button">My Profile</button>
              <button type="button">Settings</button>
              <button type="button" className="logout-button">
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardTopbar;