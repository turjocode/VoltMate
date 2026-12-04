import { Outlet } from "react-router-dom";
import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import DashboardTopbar from "../components/dashboard/DashboardTopbar";
import "./DashboardLayout.css";

type DashboardRole = "seeker" | "provider" | "admin";

interface DashboardLayoutProps {
  role: DashboardRole;
  accountRole?: DashboardRole;
}

function DashboardLayout({ role, accountRole }: DashboardLayoutProps) {
  return (
    <div className="dashboard-layout">
      <DashboardSidebar role={accountRole ?? role} />

      <div className="dashboard-main">
        <DashboardTopbar role={role} />

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;