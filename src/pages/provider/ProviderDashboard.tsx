import { useEffect, useState } from "react";
import "./ProviderDashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

interface ProviderOverview {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  profile: {
    description: string;
    address: string;
    serviceRadius: number;
    verificationStatus: string;
    isAvailable: boolean;
  };
  statistics: {
    totalPorts: number;
    availablePorts: number;
    totalBookings: number;
    pendingBookings: number;
    acceptedBookings: number;
    completedBookings: number;
  };
}

function ProviderDashboard() {
  const [overview, setOverview] = useState<ProviderOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
const [availabilityError, setAvailabilityError] = useState("");

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/providers/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load dashboard");
        }

        setOverview(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const toggleProviderAvailability = async () => {
  if (!overview || updatingAvailability) return;

  try {
    setUpdatingAvailability(true);
    setAvailabilityError("");

    const token = localStorage.getItem("voltmate_token");
    const newAvailability = !overview.profile.isAvailable;

    const response = await fetch(`${API_URL}/providers/availability`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        isAvailable: newAvailability,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update availability");
    }

    setOverview((previous) =>
      previous
        ? {
            ...previous,
            profile: {
              ...previous.profile,
              isAvailable: result.data.isAvailable,
            },
          }
        : previous
    );
  } catch (err) {
    setAvailabilityError(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setUpdatingAvailability(false);
  }
};

  if (loading) {
    return <p>Loading your dashboard...</p>;
  }

  if (error || !overview) {
    return <p>{error || "Dashboard data unavailable"}</p>;
  }

  const { user, profile, statistics } = overview;

  return (
    <div className="provider-dashboard">
      <div className="provider-dashboard-header">
        <div>
          <h1>Welcome, {user.name}</h1>
          <p>Here's an overview of your Power Provider account.</p>
        </div>

        <button type="button" className={`provider-status ${profile.isAvailable ? "available" : "unavailable"}`} onClick={toggleProviderAvailability} disabled={updatingAvailability}> {updatingAvailability ? "Updating..." : profile.isAvailable ? "Available — Turn Off" : "Unavailable — Turn On"}</button>
      </div>
        {availabilityError && (<p role="alert">{availabilityError}</p>)}

      <div className="provider-statistics">
        <div className="provider-stat-card">
          <span>Total Charging Ports</span>
          <h2>{statistics.totalPorts}</h2>
        </div>

        <div className="provider-stat-card">
          <span>Available Ports</span>
          <h2>{statistics.availablePorts}</h2>
        </div>

        <div className="provider-stat-card">
          <span>Total Bookings</span>
          <h2>{statistics.totalBookings}</h2>
        </div>

        <div className="provider-stat-card">
          <span>Pending Requests</span>
          <h2>{statistics.pendingBookings}</h2>
        </div>

        <div className="provider-stat-card">
          <span>Accepted Bookings</span>
          <h2>{statistics.acceptedBookings}</h2>
        </div>

        <div className="provider-stat-card">
          <span>Completed Bookings</span>
          <h2>{statistics.completedBookings}</h2>
        </div>
      </div>

      <div className="provider-profile-card">
        <h2>Provider Profile</h2>

        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Phone:</strong> {user.phone}</p>
        <p><strong>Address:</strong> {profile.address}</p>
        <p><strong>Service Radius:</strong> {profile.serviceRadius} km</p>
        <p><strong>Verification:</strong> {profile.verificationStatus}</p>
        <p><strong>Description:</strong> {profile.description || "No description added yet."}</p>
      </div>
    </div>
  );
}

export default ProviderDashboard;