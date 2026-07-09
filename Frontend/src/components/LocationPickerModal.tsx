import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { MapPin, Search, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DEFAULT_CENTER: [number, number] = [26.8467, 80.9462]; // Lucknow

export default function LocationPickerModal({ open, onOpenChange }: Props) {
  const { location, setLocation } = useAuth();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  
  const [currentLat, setCurrentLat] = useState(location?.lat || DEFAULT_CENTER[0]);
  const [currentLng, setCurrentLng] = useState(location?.lng || DEFAULT_CENTER[1]);
  const [address, setAddress] = useState(location?.address || "Fetching address...");
  const [isFetching, setIsFetching] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!open || !mapContainerRef.current) return;
    
    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [currentLat, currentLng],
        zoom: 15,
        zoomControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const icon = L.divIcon({
        html: '<div style="font-size:32px;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.3));transform:translateY(-10px);">📍</div>',
        className: "",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([currentLat, currentLng], { draggable: true, icon }).addTo(map);
      markerRef.current = marker;

      // Update on drag end
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        setCurrentLat(pos.lat);
        setCurrentLng(pos.lng);
        fetchAddress(pos.lat, pos.lng);
      });

      // Update on map click
      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        setCurrentLat(e.latlng.lat);
        setCurrentLng(e.latlng.lng);
        fetchAddress(e.latlng.lat, e.latlng.lng);
      });

      mapRef.current = map;
      
      // Fetch initial address if not set
      if (!location?.address) {
        fetchAddress(currentLat, currentLng);
      }
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Handle address lookup
  const fetchAddress = async (lat: number, lng: number) => {
    setIsFetching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.display_name) {
        // Simplify address
        const parts = data.display_name.split(", ");
        const short = parts.slice(0, 3).join(", ");
        setAddress(short);
      } else {
        setAddress("Location selected");
      }
    } catch {
      setAddress("Location selected");
    } finally {
      setIsFetching(false);
    }
  };

  const handleConfirm = () => {
    setLocation({ lat: currentLat, lng: currentLng, address });
    onOpenChange(false);
  };

  const handleUseCurrentLocation = () => {
    if ("geolocation" in navigator) {
      setIsFetching(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCurrentLat(lat);
          setCurrentLng(lng);
          if (mapRef.current && markerRef.current) {
            const newLatLng = new L.LatLng(lat, lng);
            markerRef.current.setLatLng(newLatLng);
            mapRef.current.flyTo(newLatLng, 15);
          }
          fetchAddress(lat, lng);
        },
        () => {
          setIsFetching(false);
          alert("Could not get your location.");
        }
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0 bg-white">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle>Select Your Location</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              readOnly
              value={isFetching ? "Locating..." : address}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-accent/40 border border-transparent text-sm focus:outline-none"
              placeholder="Search location..."
            />
          </div>
          <button
            onClick={handleUseCurrentLocation}
            className="flex items-center gap-2 text-primary font-semibold text-sm mt-3 hover:opacity-80 transition"
          >
            <MapPin className="w-4 h-4" /> Use my current location
          </button>
        </div>

        <div className="relative w-full h-[350px] bg-accent/20">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

        <div className="p-4 border-t border-border bg-gray-50 flex justify-end gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 rounded-lg font-medium text-sm hover:bg-accent transition"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isFetching}
            className="px-6 py-2 rounded-lg bg-primary text-white font-semibold text-sm hover:opacity-90 transition flex items-center gap-2 disabled:opacity-70"
          >
            {isFetching && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirm Location
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
