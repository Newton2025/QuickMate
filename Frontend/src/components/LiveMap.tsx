import { useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair } from "lucide-react";

type Props = {
  userLatLng: [number, number] | null;
  partnerLatLng: [number, number] | null;
  className?: string;
  showRecenter?: boolean;
  zoomControl?: boolean;
};

const USER_ICON = L.divIcon({
  html: '<div style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">📍</div>',
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const RIDER_ICON = L.divIcon({
  html: '<div style="font-size:28px;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.4))">🛵</div>',
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const TWEEN_DURATION = 1800; // ms — must be >= server update interval

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function LiveMap({ userLatLng, partnerLatLng, className = "", showRecenter = true, zoomControl = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const rafRef = useRef<number>(0);
  const fromRef = useRef<L.LatLng | null>(null);
  const toRef = useRef<L.LatLng | null>(null);
  const startRef = useRef<number>(0);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const center: L.LatLngExpression = userLatLng
      ? [userLatLng[0], userLatLng[1]]
      : [28.6139, 77.209]; // Default: New Delhi

    const map = L.map(containerRef.current, {
      center,
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    if (zoomControl) {
      L.control.zoom({ position: "bottomright" }).addTo(map);
    }

    mapRef.current = map;

    return () => {
      cancelAnimationFrame(rafRef.current);
      map.remove();
      mapRef.current = null;
      userMarkerRef.current = null;
      riderMarkerRef.current = null;
      accuracyCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // User marker (static)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLatLng) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(userLatLng, { icon: USER_ICON }).addTo(map);
      // Accuracy circle
      accuracyCircleRef.current = L.circle(userLatLng, {
        radius: 50,
        color: "oklch(0.55 0.18 145)",
        fillColor: "oklch(0.55 0.18 145)",
        fillOpacity: 0.1,
        weight: 1,
      }).addTo(map);
      map.setView(userLatLng, 15);
    } else {
      userMarkerRef.current.setLatLng(userLatLng);
      accuracyCircleRef.current?.setLatLng(userLatLng);
      if (!partnerLatLng) {
        map.flyTo(userLatLng, 15, { duration: 0.8 });
      }
    }
  }, [userLatLng, partnerLatLng]);

  // Rider marker (animated)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !partnerLatLng) return;

    const newLatLng = L.latLng(partnerLatLng[0], partnerLatLng[1]);

    if (!riderMarkerRef.current) {
      riderMarkerRef.current = L.marker(partnerLatLng, { icon: RIDER_ICON }).addTo(map);
      fromRef.current = newLatLng;
      toRef.current = newLatLng;
      return;
    }

    // Set up tween
    fromRef.current = riderMarkerRef.current.getLatLng();
    toRef.current = newLatLng;
    startRef.current = performance.now();

    cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      if (!fromRef.current || !toRef.current || !riderMarkerRef.current) return;

      const elapsed = now - startRef.current;
      const t = Math.min(1, elapsed / TWEEN_DURATION);
      const eased = easeOutCubic(t);

      const lat = fromRef.current.lat + (toRef.current.lat - fromRef.current.lat) * eased;
      const lng = fromRef.current.lng + (toRef.current.lng - fromRef.current.lng) * eased;

      riderMarkerRef.current.setLatLng([lat, lng]);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [partnerLatLng]);

  // Fit bounds when both markers exist
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLatLng || !partnerLatLng) return;

    // Only fit bounds once when partner first appears
    const bounds = L.latLngBounds([userLatLng, partnerLatLng]);
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLatLng, !!partnerLatLng]);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userLatLng && partnerLatLng) {
      const bounds = L.latLngBounds([userLatLng, partnerLatLng]);
      map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 16, duration: 0.8 });
    } else if (userLatLng) {
      map.flyTo(userLatLng, 15, { duration: 0.8 });
    }
  }, [userLatLng, partnerLatLng]);

  return (
    <div className={`relative rounded-xl overflow-hidden border border-border ${className}`}>
      <div ref={containerRef} className="w-full h-full min-h-[300px]" />

      {showRecenter && (
        <button
          onClick={handleRecenter}
          className="absolute bottom-14 right-3 z-[1000] w-10 h-10 rounded-full bg-card/95 backdrop-blur border border-border shadow-lg flex items-center justify-center hover:bg-accent transition-colors"
          title="Recenter map"
        >
          <Crosshair className="w-5 h-5 text-primary" />
        </button>
      )}
    </div>
  );
}
