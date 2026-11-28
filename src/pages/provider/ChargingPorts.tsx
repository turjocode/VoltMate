import { useEffect, useState } from "react";
import "./ChargingPorts.css";

const API_URL = import.meta.env.VITE_API_URL;

interface ChargingPort {
  _id: string;
  name: string;
  connectors: string[];
  supportedDevices: string[];
  powerOutput: number;
  pricePerHour: number;
  isAvailable: boolean;
}

function ChargingPorts() {
  const [ports, setPorts] = useState<ChargingPort[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
  name: "",
  connectors: [] as string[],
  supportedDevices: [] as string[],
  powerOutput: "",
  pricePerHour: "",
});

const [isSubmitting, setIsSubmitting] = useState(false);
const [formMessage, setFormMessage] = useState("");
const [editingPortId, setEditingPortId] = useState<string | null>(null);

const handleInputChange = (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const { name, value } = event.target;

  setFormData((previous) => ({
    ...previous,
    [name]: value,
  }));
};

const handleCheckboxChange = (
  field: "connectors" | "supportedDevices",
  value: string
) => {
  setFormData((previous) => ({
    ...previous,
    [field]: previous[field].includes(value)
      ? previous[field].filter((item) => item !== value)
      : [...previous[field], value],
  }));
};

const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setFormMessage("");

  if (
    !formData.name.trim() ||
    formData.connectors.length === 0 ||
    formData.supportedDevices.length === 0 ||
    Number(formData.powerOutput) < 1 ||
    Number(formData.pricePerHour) < 0
  ) {
    setFormMessage("Please complete all fields with valid values.");
    return;
  }

  try {
    setIsSubmitting(true);

    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(
  editingPortId
    ? `${API_URL}/providers/ports/${editingPortId}`
    : `${API_URL}/providers/ports`,
  {
    method: editingPortId ? "PATCH" : "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...formData,
      powerOutput: Number(formData.powerOutput),
      pricePerHour: Number(formData.pricePerHour),
    }),
  }
);

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to add charging port");
    }

    if (editingPortId) {
  setPorts((previous) =>
    previous.map((port) =>
      port._id === editingPortId ? result.data : port
    )
  );
} else {
  setPorts((previous) => [result.data, ...previous]);
}

    setFormData({
      name: "",
      connectors: [],
      supportedDevices: [],
      powerOutput: "",
      pricePerHour: "",
    });
    setEditingPortId(null);

    setFormMessage(
  editingPortId
    ? "Charging port updated successfully."
    : "Charging port added successfully."
);
  } catch (err) {
    setFormMessage(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setIsSubmitting(false);
  }
};

const toggleAvailability = async (port: ChargingPort) => {
  try {
    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(`${API_URL}/providers/ports/${port._id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        isAvailable: !port.isAvailable,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to update availability");
    }

    setPorts((previous) =>
      previous.map((item) =>
        item._id === port._id ? result.data : item
      )
    );
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Failed to update availability"
    );
  }
};

const handleDelete = async (portId: string) => {
  if (!window.confirm("Are you sure you want to delete this charging port?")) {
    return;
  }

  try {
    const token = localStorage.getItem("voltmate_token");

    const response = await fetch(`${API_URL}/providers/ports/${portId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete charging port");
    }

    setPorts((previous) =>
      previous.filter((port) => port._id !== portId)
    );
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Failed to delete charging port"
    );
  }
};

const handleEdit = (port: ChargingPort) => {
  setEditingPortId(port._id);

  setFormData({
    name: port.name,
    connectors: port.connectors,
    supportedDevices: port.supportedDevices,
    powerOutput: String(port.powerOutput),
    pricePerHour: String(port.pricePerHour),
  });

  setFormMessage("");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

  useEffect(() => {
    const fetchPorts = async () => {
      try {
        const token = localStorage.getItem("voltmate_token");

        const response = await fetch(`${API_URL}/providers/ports`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load charging ports");
        }

        setPorts(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPorts();
  }, []);

  return (
    <div className="charging-ports-page">
      <div className="charging-ports-header">
        <div>
          <h1>Charging Ports</h1>
          <p>Manage your charging ports and their availability.</p>
        </div>
      </div>
      <form className="charging-port-form" onSubmit={handleSubmit}>
  <h2>{editingPortId ? "Edit Charging Port" : "Add a Charging Port"}</h2>

  <label>
    Port Name
    <input
      type="text"
      name="name"
      value={formData.name}
      onChange={handleInputChange}
      placeholder="e.g. USB-C Fast Charger"
      required
    />
  </label>

  <fieldset>
    <legend>Connector Types</legend>
    {["USB-C", "Lightning", "Micro-USB", "USB-A", "Wireless"].map(
      (connector) => (
        <label key={connector}>
          <input
            type="checkbox"
            checked={formData.connectors.includes(connector)}
            onChange={() => handleCheckboxChange("connectors", connector)}
          />
          {connector}
        </label>
      )
    )}
  </fieldset>

  <fieldset>
    <legend>Supported Devices</legend>
    {[
      ["phone", "Phone"],
      ["laptop", "Laptop"],
      ["tablet", "Tablet"],
      ["smartwatch", "Smartwatch"],
      ["power-bank", "Power Bank"],
    ].map(([value, label]) => (
      <label key={value}>
        <input
          type="checkbox"
          checked={formData.supportedDevices.includes(value)}
          onChange={() => handleCheckboxChange("supportedDevices", value)}
        />
        {label}
      </label>
    ))}
  </fieldset>

  <label>
    Power Output (Watts)
    <input
      type="number"
      name="powerOutput"
      min="1"
      max="500"
      value={formData.powerOutput}
      onChange={handleInputChange}
      required
    />
  </label>

  <label>
    Price Per Hour (৳)
    <input
      type="number"
      name="pricePerHour"
      min="0"
      step="0.01"
      value={formData.pricePerHour}
      onChange={handleInputChange}
      required
    />
  </label>

  {formMessage && <p role="alert">{formMessage}</p>}

  <button type="submit" disabled={isSubmitting}>
    {isSubmitting ? "Saving..." : editingPortId ? "Update Charging Port": "Add Charging Port"}
  </button>
</form>

      {isLoading && <p>Loading charging ports...</p>}
      {error && <p>{error}</p>}

      {!isLoading && !error && ports.length === 0 && (
        <p>You haven't added any charging ports yet.</p>
      )}
      {!isLoading && !error && ports.length > 0 && (
  <div className="charging-ports-grid">
    {ports.map((port) => (
      <div className="charging-port-card" key={port._id}>
        <div className="charging-port-card-header">
          <h3>{port.name}</h3>
          <span className={port.isAvailable ? "available" : "unavailable"}>
            {port.isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>

        <p><strong>Connectors:</strong> {port.connectors.join(", ")}</p>
        <p><strong>Devices:</strong> {port.supportedDevices.join(", ")}</p>
        <p><strong>Power:</strong> {port.powerOutput}W</p>
        <p><strong>Price:</strong> ৳{port.pricePerHour}/hour</p>
        <button type="button" onClick={() => toggleAvailability(port)}> Mark as {port.isAvailable ? "Unavailable" : "Available"}</button>
        <button type="button" onClick={() => handleEdit(port)}> Edit Port</button>
        <button type="button" onClick={() => handleDelete(port._id)}> Delete Port</button>

      </div>
    ))}
  </div>
)}
    </div>
  );
}

export default ChargingPorts;