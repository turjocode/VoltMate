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
import Contact from "./pages/Contact/Contact";
import Sidebar from "./components/Sidebar/Sidebar";

import Auth from "./pages/Auth/Auth";
import DashboardLayout from "./layouts/DashboardLayout";
import SeekerDashboard from "./pages/seeker/SeekerDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import ChargingPorts from "./pages/provider/ChargingPorts";
import ProviderBookings from "./pages/provider/ProviderBookings";
import FindProviders from "./pages/seeker/FindProviders";
import PublicProviderProfile from "./pages/seeker/PublicProviderProfile";
import MyBookings from "./pages/seeker/MyBookings";
import BecomeProvider from "./pages/seeker/BecomeProvider";
import Payment from "./pages/seeker/Payment";
import Profile from "./pages/profile/Profile";
import Settings from "./pages/settings/Settings";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminVerification from "./pages/admin/AdminVerification";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminReports from "./pages/admin/AdminReports";
import AdminComplaints from "./pages/admin/AdminComplaints";
import Reports from "./pages/support/Reports";
import Complaints from "./pages/support/Complaints";
import Terms from "./pages/terms/Terms";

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
      <Route path="/contact" element={<Contact />} />

      {/* Authentication */}
      <Route path="/login" element={<Auth />} />
      <Route path="/signup" element={<Auth />} />
      <Route path="/terms-and-conditions" element={<Terms />} />

      {/* Seeker dashboard */}
      <Route path="/seeker" element={<ProtectedRoute role="seeker"><DashboardLayout role="seeker" /></ProtectedRoute>}>

        <Route path="dashboard" element={<SeekerDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="providers" element={<FindProviders />} />
        <Route path="providers/:providerId" element={<PublicProviderProfile />}/>
        <Route path="bookings" element={<MyBookings />} />
        <Route path="reports" element={<Reports />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="payment/:bookingId" element={<Payment />} />
        <Route path="history" element={<DashboardPlaceholder />} />
        <Route path="become-provider" element={<BecomeProvider />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Provider dashboard */}
      <Route path="/provider" element={ <ProtectedRoute role="provider"><DashboardLayout role="provider" /></ProtectedRoute>}>
      
        <Route path="dashboard" element={<ProviderDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="ports" element={<ChargingPorts />} />
        <Route path="availability" element={<DashboardPlaceholder />} />
        <Route path="bookings" element={<ProviderBookings />} />
        <Route path="reports" element={<Reports />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Admin dashboard */}
      <Route path="/admin" element={ <ProtectedRoute role="admin"><DashboardLayout role="admin" /></ProtectedRoute>}
>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="verification" element={<AdminVerification />} />
        <Route path="profile" element={<Profile />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;