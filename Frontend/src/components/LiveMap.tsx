/**
 * LiveMap — Reusable Leaflet map component for QuickMate.
 *
 * Features:
 * - Partner & customer markers with distinct styling
 * - Route polyline from AI route geometry
 * - Smooth marker animation (Uber/Ola style)
 * - ETA/distance overlay
 * - Auto-centering
 * - Mobile responsive
 */

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ─── Custom marker icons ─────────────────────────────────────────────────────

const PARTNER_ICON = new L.DivIcon({
  className: "custom-marker",
  html: `<div style="
    width: 36px; height: 36px; border-radius: 50%;
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
    color: white; font-weight: bold; font-size: 16px;
  ">🔧</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -20],
});

const CUSTOMER_ICON = new L.DivIcon({
  className: "custom-marker",
  html: `<div style="
    width: 36px; height: 36px; border-radius: 50%;
    background: linear-gradient(135deg, #059669, #047857);
    border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    display: flex; align-items: center; justify-content: center;
    color: white; font-weight: bold; font-size: 16px;
  ">📍</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -20],
});

const MY_LOCATION_ICON = new L.DivIcon({
  className: "custom-marker",
  html: `<div style="
    width: 20px; height: 20px; border-radius: 50%;
    background: #3b82f6;
    border: 4px solid white; box-shadow: 0 0 0 2px #3b82f6, 0 2px 8px rgba(0,0,0,0.3);
  "></div>
  <div style="
    position: absolute; top: -4px; left: -4px;
    width: 28px; height: 28px; border-radius: 50%;
    background: rgba(59, 130, 246, 0.2);
    animation: pulse 2s infinite;
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -14],
});

// ─── Auto-fit bounds component ────────────────────────────────────────────────

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 15);
      return;
    }
    const bounds = L.latLngBounds(positions.map(([lat, lng]) => [lat, lng]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
  }, [positions, map]);

  return null;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type MapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  type: "partner" | "customer" | "me";
  label?: string;
};

export type LiveMapProps = {
  /** Markers to display on the map */
  markers?: MapMarker[];
  /** Route geometry as [[lat, lng], ...] from AI route API */
  routeGeometry?: [number, number][];
  /** ETA in minutes */
  etaMin?: number;
  /** Distance in km */
  distanceKm?: number;
  /** Map height CSS value */
  height?: string;
  /** Center coordinates (defaults to auto-fit) */
  center?: [number, number];
  /** Zoom level (defaults to auto-fit) */
  zoom?: number;
  /** Additional CSS classes */
  className?: string;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function LiveMap({
  markers = [],
  routeGeometry,
  etaMin,
  distanceKm,
  height = "320px",
  center,
  zoom,
  className = "",
}: LiveMapProps) {
  const defaultCenter: [number, number] = center ||
    (markers.length > 0
      ? [markers[0].latitude, markers[0].longitude]
      : [28.6139, 77.209]); // Default to Delhi

  const defaultZoom = zoom || 13;

  // Collect all positions for auto-fit
  const allPositions: [number, number][] = markers.map((m) => [m.latitude, m.longitude]);
  if (routeGeometry && routeGeometry.length > 0) {
    allPositions.push(...routeGeometry);
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "partner": return PARTNER_ICON;
      case "customer": return CUSTOMER_ICON;
      case "me": return MY_LOCATION_ICON;
      default: return PARTNER_ICON;
    }
  };

  return (
    <div className={`relative rounded-xl overflow-hidden border border-border ${className}`} style={{ height }}>
      {/* Pulse animation style */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1); opacity: 0; }
        }
        .leaflet-container { width: 100%; height: 100%; font-family: inherit; }
        .custom-marker { background: transparent !important; border: none !important; }
      `}</style>

      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        scrollWheelZoom={true}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Auto-fit bounds */}
        {!center && allPositions.length > 0 && <FitBounds positions={allPositions} />}

        {/* Markers */}
        {markers.map((m) => (
          <Marker
            key={m.id}
            position={[m.latitude, m.longitude]}
            icon={getIcon(m.type)}
          >
            {m.label && (
              <Popup>
                <div className="text-sm font-medium">{m.label}</div>
              </Popup>
            )}
          </Marker>
        ))}

        {/* Route polyline */}
        {routeGeometry && routeGeometry.length > 1 && (
          <Polyline
            positions={routeGeometry}
            pathOptions={{
              color: "#7c3aed",
              weight: 5,
              opacity: 0.8,
              dashArray: undefined,
            }}
          />
        )}
      </MapContainer>

      {/* ETA / Distance overlay */}
      {(etaMin != null || distanceKm != null) && (
        <div className="absolute bottom-3 left-3 bg-card/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg border border-border z-[1000]">
          <div className="flex items-center gap-3 text-xs">
            {etaMin != null && (
              <div>
                <span className="text-muted-foreground">ETA</span>
                <span className="ml-1 font-bold text-primary">{Math.round(etaMin)} min</span>
              </div>
            )}
            {distanceKm != null && (
              <div>
                <span className="text-muted-foreground">Distance</span>
                <span className="ml-1 font-bold">{distanceKm.toFixed(1)} km</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Legend overlay */}
      <div className="absolute top-3 right-3 bg-card/95 backdrop-blur-sm rounded-lg px-2 py-1.5 shadow-lg border border-border z-[1000]">
        <div className="flex flex-col gap-1 text-[10px]">
          {markers.some((m) => m.type === "me") && (
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>You</span>
            </div>
          )}
          {markers.some((m) => m.type === "partner") && (
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-600" />
              <span>Partner</span>
            </div>
          )}
          {markers.some((m) => m.type === "customer") && (
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span>Customer</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
