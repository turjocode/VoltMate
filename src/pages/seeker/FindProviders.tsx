import { useEffect, useState } from "react";
import "./FindProviders.css";

const API_URL = import.meta.env.VITE_API_URL;

interface ChargingPort {
  _id: string;
  name: string;
  connectors: string[];
  supportedDevices: string[];
  powerOutput: number;
  pricePerHour: number;
}

interface Provider {
  _id: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  description: string;
  address: string;
  serviceRadius: number;
  location: {
    coordinates: [number, number];
  };
  ports: ChargingPort[];
}

interface BookingForm {
  chargingPortId: string;
  device: string;
  requestedStartTime: string;
  durationHours: number;
  seekerNote: string;
}

function FindProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedConnector, setSelectedConnector] = useState("all");
  const [selectedDevice, setSelectedDevice] = useState("all");
  const [sortByPrice, setSortByPrice] = useState("none");
  const [bookingPortId, setBookingPortId] = useState<string | null>(null);

  const [bookingForm, setBookingForm] = useState<BookingForm>({ chargingPortId: "", device: "phone", requestedStartTime: "", durationHours: 1, seekerNote: "",});
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/seekers/providers`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load providers");
        }

        setProviders(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  const filteredProviders = providers
  .map((provider) => ({
    ...provider,
    ports: provider.ports.filter((port) => {
      const matchesConnector =
        selectedConnector === "all" ||
        port.connectors.includes(selectedConnector);

      const matchesDevice =
        selectedDevice === "all" ||
        port.supportedDevices.includes(selectedDevice);

      return matchesConnector && matchesDevice;
    }),
  }))
  .filter((provider) => {
    const matchesSearch =
      provider.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.address.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch && provider.ports.length > 0;
  });

if (sortByPrice !== "none") {
  filteredProviders.sort((a, b) => {
    const priceA = Math.min(...a.ports.map((port) => port.pricePerHour));
    const priceB = Math.min(...b.ports.map((port) => port.pricePerHour));

    return sortByPrice === "low" ? priceA - priceB : priceB - priceA;
  });
}

const handleBookingSubmit = async (event: React.FormEvent) => {
  event.preventDefault();

  if (bookingSubmitting) return;

  try {
    setBookingSubmitting(true);
    setBookingMessage("");

    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(`${API_URL}/seekers/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...bookingForm,
        requestedStartTime: new Date(
          bookingForm.requestedStartTime
        ).toISOString(),
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to submit booking");
    }

    setBookingMessage("Booking request submitted successfully.");
    setBookingPortId(null);

    setBookingForm({
      chargingPortId: "",
      device: "phone",
      requestedStartTime: "",
      durationHours: 1,
      seekerNote: "",
    });
  } catch (err) {
    setBookingMessage(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setBookingSubmitting(false);
  }
};
  if (loading) return <p>Finding available providers...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="find-providers-page">
      <div className="find-providers-header">
        <div>
          <h1>Find Power Providers</h1>
          <p>Discover available charging ports near you.</p>
        </div>
        <div className="provider-filters">
  <input
    type="text"
    placeholder="Search by provider name or address..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    value={selectedConnector}
    onChange={(e) => setSelectedConnector(e.target.value)}
  >
    <option value="all">All Connectors</option>
    <option value="USB-C">USB-C</option>
    <option value="Lightning">Lightning</option>
    <option value="Micro-USB">Micro-USB</option>
    <option value="USB-A">USB-A</option>
    <option value="Wireless">Wireless</option>
  </select>

  <select
    value={selectedDevice}
    onChange={(e) => setSelectedDevice(e.target.value)}
  >
    <option value="all">All Devices</option>
    <option value="phone">Phone</option>
    <option value="laptop">Laptop</option>
    <option value="tablet">Tablet</option>
    <option value="smartwatch">Smartwatch</option>
    <option value="power-bank">Power Bank</option>
  </select>

  <select
    value={sortByPrice}
    onChange={(e) => setSortByPrice(e.target.value)}
  >
    <option value="none">Default Order</option>
    <option value="low">Lowest Price First</option>
    <option value="high">Highest Price First</option>
  </select>
</div>
      </div>

      {filteredProviders.length === 0 ? (
        <div className="providers-empty-state">
          <h2>No matching providers found</h2>
          <p>Try changing your search or filter settings.</p>
        </div>
      ) : (
        <div className="providers-grid">
          {filteredProviders.map((provider) => (
            <div className="provider-card" key={provider._id}>
              <div className="provider-card-header">
                <h2>{provider.user.name}</h2>
                <span>Available</span>
              </div>

              <p className="provider-address">{provider.address}</p>

              <p>
                {provider.description || "No description provided."}
              </p>

              <p>
                <strong>Service Radius:</strong> {provider.serviceRadius} km
              </p>

              <div className="provider-ports">
                <h3>Available Charging Ports</h3>

                {provider.ports.map((port) => (
                  <div className="provider-port-item" key={port._id}>
                    <h4>{port.name}</h4>
                    <p>
                      <strong>Connectors:</strong>{" "}
                      {port.connectors.join(", ")}
                    </p>
                    <p>
                      <strong>Devices:</strong>{" "}
                      {port.supportedDevices.join(", ")}
                    </p>
                    <p>
                      <strong>Power:</strong> {port.powerOutput} W
                    </p>
                    <p>
                      <strong>Price:</strong> ৳{port.pricePerHour}/hour
                    </p>
                    <button
  type="button"
  className="booking-toggle-button"
  onClick={() => {
    setBookingPortId(
      bookingPortId === port._id ? null : port._id
    );

    setBookingForm({
      chargingPortId: port._id,
      device: port.supportedDevices[0] || "phone",
      requestedStartTime: "",
      durationHours: 1,
      seekerNote: "",
    });

    setBookingMessage("");
  }}
>
  {bookingPortId === port._id ? "Close Booking Form" : "Request Booking"}
</button>

{bookingPortId === port._id && (
  <form
    className="seeker-booking-form"
    onSubmit={handleBookingSubmit}
  >
    <h4>Request This Charging Port</h4>

    <label>
      Device
      <select
        value={bookingForm.device}
        onChange={(e) =>
          setBookingForm({
            ...bookingForm,
            device: e.target.value,
          })
        }
      >
        {port.supportedDevices.map((device) => (
          <option key={device} value={device}>
            {device}
          </option>
        ))}
      </select>
    </label>

    <label>
      Requested Start Time
      <input
        type="datetime-local"
        required
        value={bookingForm.requestedStartTime}
        onChange={(e) =>
          setBookingForm({
            ...bookingForm,
            requestedStartTime: e.target.value,
          })
        }
      />
    </label>

    <label>
      Duration (hours)
      <input
        type="number"
        min="0.5"
        max="24"
        step="0.5"
        required
        value={bookingForm.durationHours}
        onChange={(e) =>
          setBookingForm({
            ...bookingForm,
            durationHours: Number(e.target.value),
          })
        }
      />
    </label>

    <label>
      Note (optional)
      <textarea
        maxLength={500}
        value={bookingForm.seekerNote}
        onChange={(e) =>
          setBookingForm({
            ...bookingForm,
            seekerNote: e.target.value,
          })
        }
        placeholder="Add any additional information..."
      />
    </label>

    {bookingMessage && (
      <p role="alert" className="booking-message">
        {bookingMessage}
      </p>
    )}

    <button type="submit" disabled={bookingSubmitting}>
      {bookingSubmitting ? "Submitting..." : "Submit Booking Request"}
    </button>
  </form>
)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FindProviders;