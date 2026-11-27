import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

import Hero from "./components/home/Hero/Hero";
import HowItWorks from "./components/home/HowItWorks/HowItWorks";
import ForSeekers from "./components/home/ForSeekers/ForSeekers";
import ForProviders from "./components/home/ForProviders/ForProviders";
import WhyVoltMate from "./components/home/WhyVoltMate/WhyVoltMate";
import SafetyTrust from "./components/home/SafetyTrust/SafetyTrust";
import FinalCTA from "./components/home/FinalCTA/FinalCTA";
import Sidebar from "./components/Sidebar/Sidebar";

import Auth from "./pages/Auth/Auth";
import DashboardLayout from "./layouts/DashboardLayout";
import SeekerDashboard from "./pages/seeker/SeekerDashboard";

function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <HowItWorks />
        <ForSeekers />
        <ForProviders />
        <WhyVoltMate />
        <SafetyTrust />
        <FinalCTA />
        <Sidebar />
      </main>

      <Footer />
    </>
  );
}

function DashboardPlaceholder() {
  const location = useLocation();

  const pageName = location.pathname
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(/-/g, " ");

  return (
    <div>
      <h2 style={{ color: "#eeeee7", textTransform: "capitalize" }}>
        {pageName || "Dashboard"}
      </h2>
      <p style={{ color: "#899189" }}>
        This section is under development.
      </p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public website */}
      <Route path="/" element={<HomePage />} />

      {/* Authentication */}
      <Route path="/login" element={<Auth />} />
      <Route path="/signup" element={<Auth />} />

      {/* Seeker dashboard */}
      <Route
        path="/seeker"
        element={<DashboardLayout role="seeker" />}
      >
        <Route path="dashboard" element={<SeekerDashboard />} />
        <Route path="providers" element={<DashboardPlaceholder />} />
        <Route path="bookings" element={<DashboardPlaceholder />} />
        <Route path="history" element={<DashboardPlaceholder />} />
        <Route path="settings" element={<DashboardPlaceholder />} />
      </Route>

      {/* Provider dashboard */}
      <Route
        path="/provider"
        element={<DashboardLayout role="provider" />}
      >
        <Route path="dashboard" element={<DashboardPlaceholder />} />
        <Route path="profile" element={<DashboardPlaceholder />} />
        <Route path="ports" element={<DashboardPlaceholder />} />
        <Route path="availability" element={<DashboardPlaceholder />} />
        <Route path="bookings" element={<DashboardPlaceholder />} />
        <Route path="settings" element={<DashboardPlaceholder />} />
      </Route>

      {/* Admin dashboard */}
      <Route
        path="/admin"
        element={<DashboardLayout role="admin" />}
      >
        <Route path="dashboard" element={<DashboardPlaceholder />} />
        <Route path="users" element={<DashboardPlaceholder />} />
        <Route path="verification" element={<DashboardPlaceholder />} />
        <Route path="reports" element={<DashboardPlaceholder />} />
        <Route path="complaints" element={<DashboardPlaceholder />} />
        <Route path="settings" element={<DashboardPlaceholder />} />
      </Route>
    </Routes>
  );
}

export default App;