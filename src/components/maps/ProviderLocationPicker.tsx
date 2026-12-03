import { useEffect, useState, type FormEvent } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./ProviderLocationPicker.css";

interface LocationSearchResult {
  displayName: string;
  latitude: number;
  longitude: number;
}

interface ProviderLocationPickerProps {
  latitude: string;
  longitude: string;
  onLocationChange: (latitude: number, longitude: number) => void;
  onAddressChange: (address: string) => void;
}

const defaultPosition: [number, number] = [23.8103, 90.4125];

const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapUpdater({ position }: { position: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position, map.getZoom());
  }, [map, position]);

  return null;
}

function MapClickHandler({
  onLocationChange,
}: {
  onLocationChange: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onLocationChange(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

export default function ProviderLocationPicker({
  latitude,
  longitude,
  onLocationChange,
  onAddressChange,
}: ProviderLocationPickerProps) {
  const [locationError, setLocationError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const position: [number, number] =
    latitude !== "" && longitude !== ""
      ? [Number(latitude), Number(longitude)]
      : defaultPosition;

  const handleReverseGeocode = async (
  latitude: number,
  longitude: number
) => {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    });

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/locations/reverse?${params}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Address lookup failed.");
    }

    if (result.data.displayName) {
      onAddressChange(result.data.displayName);
    }
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    setLocationError(
      "Coordinates selected, but the address could not be detected. You can enter it manually."
    );
  }
};

  const handleLocationSelection = (
  latitude: number,
  longitude: number
) => {
  setLocationError("");
  onLocationChange(latitude, longitude);
  void handleReverseGeocode(latitude, longitude);
};

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (searchQuery.trim().length < 3) {
    setLocationError("Enter at least 3 characters to search.");
    return;
  }

  setSearching(true);
  setLocationError("");
  setSearchResults([]);

  try {
    const params = new URLSearchParams({
      q: searchQuery.trim(),
    });

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/locations/search?${params}`,
        {
            cache: "no-store",
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Location search failed.");
    }

    setSearchResults(result.data);

    if (result.data.length === 0) {
      setLocationError("No matching locations found.");
    }
  } catch (error) {
    console.error("Location search error:", error);
    setLocationError("Unable to search locations. Please try again.");
  } finally {
    setSearching(false);
  }
};
  
  const handleCurrentLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location detection.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const { latitude, longitude } = result.coords;

        handleLocationSelection(latitude, longitude);
            },
      (error) => {
        console.error("Geolocation error:", error.code, error.message);
        setLocationError(
            `Location error (${error.code}): ${error.message}`
        );
        },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="provider-location-picker">
      <div className="provider-location-map-header">
        <div>
          <h3>Select your service location</h3>
          <p>Click the map or drag the marker to set your location.</p>
        </div>

        <button type="button" onClick={handleCurrentLocation}>
          Use my location
        </button>
      </div>

            <div className="location-search-form">
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search an address, area, or landmark..."
          aria-label="Search service location"
        />

        <button type="button" onClick={(event) => handleSearch( event as unknown as FormEvent<HTMLFormElement>)} disabled={searching}>
            {searching ? "Searching..." : "Search"}
        </button>
      </div>

      {searchResults.length > 0 && (
        <div className="location-search-results">
          {searchResults.map((result, index) => (
            <button
              type="button"
              key={`${result.latitude}-${result.longitude}-${index}`}
              onClick={() => {
                handleLocationSelection(
                  result.latitude,
                  result.longitude
                );
                setSearchQuery(result.displayName);
                setSearchResults([]);
              }}
            >
              {result.displayName}
            </button>
          ))}
        </div>
      )}

      <MapContainer
        center={position}
        zoom={13}
        scrollWheelZoom
        className="provider-location-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater position={position} />

        <MapClickHandler
            onLocationChange={handleLocationSelection}
        />

        <Marker
          position={position}
          icon={markerIcon}
          draggable
          eventHandlers={{
            dragend(event) {
              const marker = event.target;
              const coordinates = marker.getLatLng();

            handleLocationSelection(
                coordinates.lat,
                coordinates.lng
            );
            },
          }}
        />
      </MapContainer>

      {locationError && (
        <p className="provider-location-error">{locationError}</p>
      )}

      {latitude && longitude && (
        <p className="provider-location-coordinates">
          Selected coordinates: {latitude}, {longitude}
        </p>
      )}
    </div>
  );
}