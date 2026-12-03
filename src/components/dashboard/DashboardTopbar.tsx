import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const savedUser = localStorage.getItem("voltmate_user");

  const currentUser = savedUser
    ? JSON.parse(savedUser) as {
        name: string;
        email: string;
        role: string;
      }
  : null;

  const handleLogout = () => {
    localStorage.removeItem("voltmate_token");
    localStorage.removeItem("voltmate_user");
    navigate("/login", { replace: true });
};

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
            <span className="profile-avatar">{currentUser?.name?.charAt(0).toUpperCase() || "U"}</span>

            <span className="profile-info">
              <span className="profile-name">{currentUser?.name || "User"}</span>
              <span className="profile-role">{roleLabels[role]}</span>
              <span className="profile-email">{currentUser?.email || ""}</span>
            </span>

            <span className="profile-chevron">⌄</span>
          </button>

          {profileOpen && (
  <div className="profile-dropdown">
    <button
      type="button"
      onClick={() => {
        setProfileOpen(false);
        navigate(`/${role}/profile`);
      }}
    >
      My Profile
    </button>

    <button
      type="button"
      onClick={() => {
        setProfileOpen(false);
        navigate(`/${role}/settings`);
      }}
    >
      Settings
    </button>

    <button
      type="button"
      className="logout-button"
      onClick={handleLogout}
    >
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