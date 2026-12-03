import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  Circle,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface DiscoveryProvider {
  _id: string;
  user: {
    name: string;
  };
  address: string;
  location: {
    coordinates: [number, number];
  };
  ports: {
    _id: string;
    name: string;
    pricePerHour: number;
  }[];
}

interface ProviderDiscoveryMapProps {
  providers: DiscoveryProvider[];
  latitude: number;
  longitude: number;
  radiusKm: number;
  selectedProviderId: string | null;
  onProviderSelect: (providerId: string) => void;
}

const providerIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const searchIcon = L.divIcon({
  className: "seeker-search-marker",
  html: '<div class="seeker-search-marker-dot"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const selectedProviderIcon = L.divIcon({
  className: "selected-provider-marker",
  html: '<div class="selected-provider-marker-dot"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function MapUpdater({
  latitude,
  longitude,
  radiusKm,
}: {
  latitude: number;
  longitude: number;
  radiusKm: number;
}) {
  const map = useMap();

  useEffect(() => {
    const latitudeOffset = radiusKm / 111.32;
    const longitudeOffset =
      radiusKm / (111.32 * Math.cos((latitude * Math.PI) / 180));

    const bounds = L.latLngBounds(
      [
        latitude - latitudeOffset,
        longitude - longitudeOffset,
      ],
      [
        latitude + latitudeOffset,
        longitude + longitudeOffset,
      ]
    );

    map.fitBounds(bounds, { padding: [30, 30] });
  }, [map, latitude, longitude, radiusKm]);

  return null;
}

export default function ProviderDiscoveryMap({
  providers,
  latitude,
  longitude,
  radiusKm,
  selectedProviderId,
  onProviderSelect,
}: ProviderDiscoveryMapProps) {
  return (
    <div className="provider-discovery-map">
      <MapContainer
        center={[latitude, longitude]}
        zoom={13}
        scrollWheelZoom
        className="provider-discovery-map-container"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater
          latitude={latitude}
          longitude={longitude}
          radiusKm={radiusKm}
        />

        <Circle
          center={[latitude, longitude]}
          radius={radiusKm * 1000}
          pathOptions={{
            color: "#527c79",
            fillColor: "#527c79",
            fillOpacity: 0.12,
            weight: 2,
          }}
        />

        <Marker
          position={[latitude, longitude]}
          icon={searchIcon}
        >
          <Popup>Your selected search location</Popup>
        </Marker>

        {providers.map((provider) => {
          const [providerLongitude, providerLatitude] =
            provider.location.coordinates;

          return (
            <Marker
              key={provider._id}
              position={[providerLatitude, providerLongitude]}
              icon={provider._id === selectedProviderId ? selectedProviderIcon : providerIcon}
              eventHandlers={{
                click: () => onProviderSelect(provider._id),
              }}
            >
              <Popup>
                <strong>{provider.user.name}</strong>
                <br />
                {provider.address}
                <br />
                {provider.ports.length} available port(s)
                <br />
                From ৳
                {Math.min(
                  ...provider.ports.map((port) => port.pricePerHour)
                )}
                /hour
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}