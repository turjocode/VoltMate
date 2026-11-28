import { useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import "./BecomeProvider.css";

const API_URL = import.meta.env.VITE_API_URL;

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "seeker" | "provider" | "admin";
  isVerified: boolean;
}

interface ConversionResponse {
  success: boolean;
  message: string;
  data?: {
    userId: string;
    role: "provider";
    token: string;
  };
}

function BecomeProvider() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    description: "",
    address: "",
    serviceRadius: 5,
    latitude: "",
    longitude: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "serviceRadius" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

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
      setError("Please enter valid latitude and longitude coordinates.");
      return;
    }

    const token = localStorage.getItem("voltmate_token");
    const storedUser = localStorage.getItem("voltmate_user");

    if (!token || !storedUser) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    let currentUser: StoredUser;

    try {
      currentUser = JSON.parse(storedUser) as StoredUser;
    } catch {
      setError("Unable to read your account information. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/providers/become-provider`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            description: formData.description,
            address: formData.address,
            longitude,
            latitude,
            serviceRadius: formData.serviceRadius,
          }),
        }
      );

      const result: ConversionResponse = await response.json();

      if (!response.ok || !result.success || !result.data?.token) {
        throw new Error(result.message || "Provider application failed.");
      }

      const updatedUser: StoredUser = {
        ...currentUser,
        id: result.data.userId,
        role: "provider",
      };

      localStorage.setItem("voltmate_token", result.data.token);
      localStorage.setItem("voltmate_user", JSON.stringify(updatedUser));

      setSuccess("Your provider profile has been created successfully.");

      navigate("/provider/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="become-provider-page">
      <div className="become-provider-header">
        <span>POWER PROVIDER APPLICATION</span>
        <h1>Become a Power Provider</h1>
        <p>
          Share your charging facilities with people nearby and become
          part of the VoltMate network.
        </p>
      </div>

      <form className="become-provider-form" onSubmit={handleSubmit}>
        <div className="provider-form-group">
          <label htmlFor="description">About Your Service</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your charging facilities..."
            maxLength={1000}
          />
        </div>

        <div className="provider-form-group">
          <label htmlFor="address">Service Address</label>
          <input
            id="address"
            name="address"
            type="text"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter your full service address"
            minLength={5}
            maxLength={300}
            required
          />
        </div>

        <div className="provider-form-group">
          <label htmlFor="serviceRadius">Service Radius (km)</label>
          <input
            id="serviceRadius"
            name="serviceRadius"
            type="number"
            min="1"
            max="100"
            value={formData.serviceRadius}
            onChange={handleChange}
            required
          />
        </div>

        <div className="provider-form-location">
          <h2>Service Location</h2>
          <p>
            We'll add an interactive map here so you can select your
            exact service location.
          </p>

          <div className="provider-form-group">
            <label htmlFor="latitude">Latitude</label>
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="Latitude"
              required
            />
          </div>

          <div className="provider-form-group">
            <label htmlFor="longitude">Longitude</label>
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="Longitude"
              required
            />
          </div>
        </div>

        {error && <p className="provider-form-error">{error}</p>}

        {success && <p className="provider-form-success">{success}</p>}

        <button
          type="submit"
          className="become-provider-submit"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Application"}
        </button>
      </form>
    </div>
  );
}

export default BecomeProvider;