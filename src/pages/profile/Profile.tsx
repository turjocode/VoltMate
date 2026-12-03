import { useEffect, useState } from "react";
import "./Profile.css";

const API_URL = import.meta.env.VITE_API_URL;

interface UserData {
  name: string;
  email: string;
  phone: string;
  role: "seeker" | "provider" | "admin";
  isVerified: boolean;
  isActive: boolean;
}

interface UserProfileData {
  profileImage: string;
  bio: string;
  city: string;
}

interface ProviderProfileData {
  description: string;
  address: string;
  serviceRadius: number;
  location: {
    type: "Point";
    coordinates: number[];
  };
  verificationStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
}

interface ProfileResponse {
  success: boolean;
  message?: string;
  data: {
    user: UserData;
    profile: UserProfileData;
    providerProfile: ProviderProfileData | null;
  };
}

function Profile() {
  const [user, setUser] = useState<UserData | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [providerProfile, setProviderProfile] =
    useState<ProviderProfileData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem("voltmate_token");

      if (!token) {
        setError("Your session has expired. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result: ProfileResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load profile.");
        }

        setUser(result.data.user);
        setProfile(result.data.profile);
        setProviderProfile(result.data.providerProfile);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const accountType =
    user?.role === "provider"
      ? "Power Provider"
      : user?.role === "admin"
        ? "Administrator"
        : "Power Seeker";

  if (loading) {
    return (
      <div className="profile-page">
        <p className="profile-message">Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page">
        <p className="profile-error">
          {error || "Unable to load your profile."}
        </p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <span className="profile-eyebrow">ACCOUNT OVERVIEW</span>
        <h2>My Profile</h2>
        <p>View your personal information and account details.</p>
      </div>

      {error && <p className="profile-error">{error}</p>}

      <section className="profile-section profile-overview">
        <div className="profile-overview-header">
          <div className="profile-avatar">
            {profile?.profileImage ? (
              <img
                src={profile.profileImage}
                alt={`${user.name}'s profile`}
              />
            ) : (
              <span>{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>

          <div className="profile-overview-info">
            <h3>{user.name}</h3>
            <p>{accountType}</p>
            <span
              className={`profile-status ${
                user.isActive ? "is-active" : "is-inactive"
              }`}
            >
              {user.isActive ? "Active Account" : "Inactive Account"}
            </span>
          </div>
        </div>

        {profile?.bio && (
          <div className="profile-bio">
            <span>About Me</span>
            <p>{profile.bio}</p>
          </div>
        )}
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <h3>Personal Information</h3>
          <p>Your registered personal details.</p>
        </div>

        <div className="profile-display-grid">
          <div className="profile-display-item">
            <span>Full Name</span>
            <strong>{user.name || "Not provided"}</strong>
          </div>

          <div className="profile-display-item">
            <span>Email Address</span>
            <strong>{user.email || "Not provided"}</strong>
          </div>

          <div className="profile-display-item">
            <span>Phone Number</span>
            <strong>{user.phone || "Not provided"}</strong>
          </div>

          <div className="profile-display-item">
            <span>City</span>
            <strong>{profile?.city || "Not provided"}</strong>
          </div>
        </div>
      </section>

      {user.role === "provider" && providerProfile && (
        <section className="profile-section">
          <div className="profile-section-heading">
            <h3>Provider Information</h3>
            <p>Your charging service details.</p>
          </div>

          <div className="profile-display-grid">
            <div className="profile-display-item profile-display-full">
              <span>Service Description</span>
              <strong>
                {providerProfile.description || "No description provided"}
              </strong>
            </div>

            <div className="profile-display-item profile-display-full">
              <span>Service Address</span>
              <strong>{providerProfile.address}</strong>
            </div>

            <div className="profile-display-item">
              <span>Service Radius</span>
              <strong>{providerProfile.serviceRadius} km</strong>
            </div>

            <div className="profile-display-item">
              <span>Service Availability</span>
              <strong>
                {providerProfile.isAvailable ? "Available" : "Unavailable"}
              </strong>
            </div>

            <div className="profile-display-item">
              <span>Verification Status</span>
              <strong
                className={`verification-${providerProfile.verificationStatus}`}
              >
                {providerProfile.verificationStatus.charAt(0).toUpperCase() +
                  providerProfile.verificationStatus.slice(1)}
              </strong>
            </div>

            <div className="profile-display-item">
              <span>Service Coordinates</span>
              <strong>
                {providerProfile.location.coordinates[1].toFixed(5)},{" "}
                {providerProfile.location.coordinates[0].toFixed(5)}
              </strong>
            </div>
          </div>
        </section>
      )}

      <section className="profile-section profile-account-section">
        <div className="profile-section-heading">
          <h3>Account Information</h3>
          <p>Your VoltMate account status.</p>
        </div>

        <div className="profile-display-grid">
          <div className="profile-display-item">
            <span>Account Type</span>
            <strong>{accountType}</strong>
          </div>

          <div className="profile-display-item">
            <span>Email Verification</span>
            <strong>{user.isVerified ? "Verified" : "Not verified"}</strong>
          </div>

          <div className="profile-display-item">
            <span>Account Status</span>
            <strong>{user.isActive ? "Active" : "Inactive"}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Profile;