import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import ProviderLocationPicker from "../../components/maps/ProviderLocationPicker";
import "./Settings.css";

const API_URL = import.meta.env.VITE_API_URL;

interface UserData {
  name: string;
  email: string;
  phone: string;
  role: "seeker" | "provider" | "admin";
  isVerified: boolean;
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    profileImage: "",
    bio: "",
    city: "",
    description: "",
    address: "",
    serviceRadius: 5,
    latitude: "",
    longitude: "",
  });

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

        const { user, profile, providerProfile } = result.data;

        setUser(user);

        setFormData({
          name: user.name || "",
          phone: user.phone || "",
          profileImage: profile?.profileImage || "",
          bio: profile?.bio || "",
          city: profile?.city || "",
          description: providerProfile?.description || "",
          address: providerProfile?.address || "",
          serviceRadius: providerProfile?.serviceRadius || 5,
          latitude: providerProfile
            ? String(providerProfile.location.coordinates[1])
            : "",
          longitude: providerProfile
            ? String(providerProfile.location.coordinates[0])
            : "",
        });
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

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "serviceRadius" ? Number(value) : value,
    }));
  };

  const handleLocationChange = (
    latitude: number,
    longitude: number
  ) => {
    setFormData((previous) => ({
      ...previous,
      latitude: String(latitude),
      longitude: String(longitude),
    }));
  };

  const handleAddressChange = (address: string) => {
    setFormData((previous) => ({
      ...previous,
      address,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("voltmate_token");

    if (!token || !user) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    if (user.role === "provider") {
      const latitude = Number(formData.latitude);
      const longitude = Number(formData.longitude);

      if (
        formData.latitude.trim() === "" ||
        formData.longitude.trim() === "" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        setError("Please select a valid service location on the map.");
        return;
      }

      if (formData.address.trim().length < 5) {
        setError("Please provide a valid service address.");
        return;
      }
    }

    setSaving(true);

    try {
      const profileResponse = await fetch(`${API_URL}/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          profileImage: formData.profileImage,
          bio: formData.bio,
          city: formData.city,
        }),
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok || !profileResult.success) {
        throw new Error(profileResult.message || "Profile update failed.");
      }

      if (user.role === "provider") {
        const providerResponse = await fetch(`${API_URL}/providers/profile`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            description: formData.description,
            address: formData.address,
            serviceRadius: formData.serviceRadius,
            latitude: Number(formData.latitude),
            longitude: Number(formData.longitude),
          }),
        });

        const providerResult = await providerResponse.json();

        if (!providerResponse.ok || !providerResult.success) {
          throw new Error(
            providerResult.message || "Provider profile update failed."
          );
        }
      }

      const savedUser = localStorage.getItem("voltmate_user");

      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          localStorage.setItem(
            "voltmate_user",
            JSON.stringify({
              ...parsedUser,
              name: formData.name,
              phone: formData.phone,
            })
          );
        } catch {
          // The server update succeeded; ignore invalid cached user data.
        }
      }

      setUser((previous) =>
        previous
          ? {
              ...previous,
              name: formData.name,
              phone: formData.phone,
            }
          : previous
      );

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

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
        <p className="profile-error">{error || "Unable to load your profile."}</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <span className="profile-eyebrow">ACCOUNT MANAGEMENT</span>
        <h2>My Profile</h2>
        <p>Manage your personal information and account details.</p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <section className="profile-section">
          <div className="profile-section-heading">
            <h3>Personal Information</h3>
            <p>Your basic account information.</p>
          </div>

          <div className="profile-form-grid">
            <div className="profile-form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={user.email}
                disabled
              />
              <small>Email changes are managed through account security.</small>
            </div>

            <div className="profile-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                minLength={5}
                maxLength={20}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                maxLength={100}
                placeholder="Your city"
              />
            </div>

            <div className="profile-form-group profile-form-full">
              <label htmlFor="profileImage">Profile Photo URL</label>
              <input
                id="profileImage"
                name="profileImage"
                type="url"
                value={formData.profileImage}
                onChange={handleChange}
                placeholder="https://example.com/photo.jpg"
              />
            </div>

            <div className="profile-form-group profile-form-full">
              <label htmlFor="bio">About Me</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                maxLength={500}
                rows={4}
                placeholder="Tell others a little about yourself..."
              />
              <small>{formData.bio.length}/500 characters</small>
            </div>
          </div>
        </section>

        {user.role === "provider" && (
          <section className="profile-section">
            <div className="profile-section-heading">
              <h3>Provider Information</h3>
              <p>Manage your charging service and location.</p>
            </div>

            <div className="profile-verification">
              <span>Verification status</span>
              <strong>Managed by VoltMate administration</strong>
            </div>

            <div className="profile-form-grid">
              <div className="profile-form-group profile-form-full">
                <label htmlFor="description">Service Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={1000}
                  rows={4}
                  placeholder="Describe your charging facilities..."
                />
              </div>

              <div className="profile-form-group profile-form-full">
                <label htmlFor="address">Service Address</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  minLength={5}
                  maxLength={300}
                  required
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="serviceRadius">Service Radius (km)</label>
                <input
                  id="serviceRadius"
                  name="serviceRadius"
                  type="number"
                  min={1}
                  max={100}
                  value={formData.serviceRadius}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="profile-location-section">
              <h4>Service Location</h4>
              <p>Choose your charging location on the map.</p>

              <ProviderLocationPicker
                latitude={formData.latitude}
                longitude={formData.longitude}
                onLocationChange={handleLocationChange}
                onAddressChange={handleAddressChange}
              />
            </div>
          </section>
        )}

        <section className="profile-section profile-account-section">
          <div className="profile-section-heading">
            <h3>Account Information</h3>
            <p>Some account details cannot be changed here.</p>
          </div>

          <div className="profile-account-details">
            <div>
              <span>Account Type</span>
              <strong>
                {user.role === "provider"
                  ? "Power Provider"
                  : user.role === "admin"
                    ? "Administrator"
                    : "Power Seeker"}
              </strong>
            </div>

            <div>
              <span>Email Verification</span>
              <strong>{user.isVerified ? "Verified" : "Not verified"}</strong>
            </div>
          </div>
        </section>

        {error && <p className="profile-error">{error}</p>}
        {success && <p className="profile-success">{success}</p>}

        <div className="profile-form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Profile;