
import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom current-location marker
const locationIcon = L.divIcon({
  className: "roadguard-location-marker",
  html: `
    <div style="
      width: 20px;
      height: 20px;
      background: #0891b2;
      border: 4px solid white;
      border-radius: 50%;
      box-shadow: 0 0 0 7px rgba(8,145,178,0.2);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, {
        duration: 1.5,
      });
    }
  }, [position, map]);

  return null;
}

function LocationMap({ location }) {
  if (!location) {
    return (
      <div className="flex h-[450px] items-center justify-center rounded-2xl bg-slate-100 p-6 text-center">
        <p className="text-slate-500">
          Location data is not available. Please enable location access.
        </p>
      </div>
    );
  }

  const position = [
    location.latitude,
    location.longitude,
  ];

  return (
    <div className="h-[450px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <MapContainer
        center={position}
        zoom={15}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={position} icon={locationIcon}>
          <Popup>
            <strong>Your Current Location</strong>
            <br />
            RoadGuard AI GPS Position
          </Popup>
        </Marker>

        <MapUpdater position={position} />
      </MapContainer>
    </div>
  );
}

export default LocationMap;
