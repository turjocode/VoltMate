import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./PublicProviderProfile.css";

const API_URL = import.meta.env.VITE_API_URL;

interface ChargingPort {
  _id: string;
  name: string;
  connectors: string[];
  supportedDevices: string[];
  powerOutput: number;
  pricePerHour: number;
}

interface PublicProvider {
  _id: string;
  name: string;
  profileImage: string;
  bio: string;
  city: string;
  description: string;
  address: string;
  serviceRadius: number;
  verificationStatus: string;
  isAvailable: boolean;
  location: {
    type: string;
    coordinates: [number, number];
  };
}

interface PublicProfileData {
  provider: PublicProvider;
  ports: ChargingPort[];
}

function PublicProviderProfile() {
  const { providerId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(
          `${API_URL}/seekers/providers/${providerId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load provider profile.");
        }

        setData(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    if (providerId) fetchProfile();
  }, [providerId]);

  if (loading) {
    return <div className="public-provider-page">Loading provider profile...</div>;
  }

  if (error || !data) {
    return (
      <div className="public-provider-page">
        <button onClick={() => navigate(-1)}>Go Back</button>
        <h2>Provider unavailable</h2>
        <p>{error || "This provider could not be found."}</p>
      </div>
    );
  }

  const { provider, ports } = data;

  return (
    <div className="public-provider-page">
      <button
        type="button"
        className="public-provider-back"
        onClick={() => navigate(-1)}
      >
        ← Back to Providers
      </button>

      <section className="public-provider-header">
        <div className="public-provider-avatar">
          {provider.profileImage ? (
            <img src={provider.profileImage} alt={provider.name} />
          ) : (
            <span>{provider.name.charAt(0).toUpperCase()}</span>
          )}
        </div>

        <div>
          <h1>{provider.name}</h1>
          <p>{provider.city || "Location not specified"}</p>
          <span>{provider.verificationStatus}</span>
          <span>{provider.isAvailable ? "Available" : "Unavailable"}</span>
        </div>
      </section>

      <section className="public-provider-section">
        <h2>About</h2>
        <p>{provider.bio || "No personal bio provided."}</p>
        <p>{provider.description || "No service description provided."}</p>
      </section>

      <section className="public-provider-section">
        <h2>Service Location</h2>
        <p>{provider.address}</p>
        <p>Service radius: {provider.serviceRadius} km</p>
        <p>
          Coordinates: {provider.location.coordinates[1]},{" "}
          {provider.location.coordinates[0]}
        </p>
      </section>

      <section className="public-provider-section">
        <h2>Available Charging Ports</h2>

        <div className="public-provider-ports">
          {ports.map((port) => (
            <article key={port._id} className="public-provider-port">
              <h3>{port.name}</h3>
              <p>Connectors: {port.connectors.join(", ")}</p>
              <p>Compatible devices: {port.supportedDevices.join(", ")}</p>
              <p>Power output: {port.powerOutput} W</p>
              <p>Price: ৳{port.pricePerHour}/hour</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default PublicProviderProfile;