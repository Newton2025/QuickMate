import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, Star, MapPin, Briefcase, CheckCircle2, Loader2, XCircle,
  Sparkles, Wrench, Zap, Wind, Paintbrush, MoreHorizontal,
  Navigation, Crosshair, Phone, Shield, Clock,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  getServiceCategories,
  createBooking,
  ApiError,
  type ServiceCategory as SCType,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

/* ── colour system per category ────────────────────────────── */
const ICON_MAP: Record<string, { icon: typeof Sparkles; color: string; bg: string; accent: string; markerColor: string }> = {
  cleaning:    { icon: Sparkles,   color: "text-amber-500",  bg: "bg-amber-50",  accent: "#f59e0b", markerColor: "#f59e0b" },
  plumbing:    { icon: Wrench,     color: "text-blue-500",   bg: "bg-blue-50",   accent: "#3b82f6", markerColor: "#3b82f6" },
  electrical:  { icon: Zap,        color: "text-orange-500", bg: "bg-orange-50",  accent: "#f97316", markerColor: "#f97316" },
  "ac repair": { icon: Wind,       color: "text-indigo-600", bg: "bg-indigo-50",  accent: "#4f46e5", markerColor: "#4f46e5" },
  carpentry:   { icon: Wrench,     color: "text-teal-600",   bg: "bg-teal-50",    accent: "#0d9488", markerColor: "#0d9488" },
  painting:    { icon: Paintbrush, color: "text-rose-500",   bg: "bg-rose-50",    accent: "#f43f5e", markerColor: "#f43f5e" },
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

type PartnerData = {
  id: string;
  name: string | null;
  phone: string;
  rating: number;
  total_jobs: number;
  total_reviews: number;
  city: string | null;
  is_available: boolean;
  experience_years: number | null;
  bio: string | null;
  skills: string[];
  service_charges: string | null;
  current_lat: number | null;
  current_lng: number | null;
  distance_km?: number | null;
};



/* ══════════════════════════════════════════════════════════ */
export default function ServiceCategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const { user, location } = useAuth();

  const [category, setCategory] = useState<SCType | null>(null);
  const [partners, setPartners] = useState<PartnerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingPartner, setBookingPartner] = useState<PartnerData | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  /* ── Load category + partners ───────────────────────── */
  useEffect(() => {
    if (!categoryId) return;
    const load = async () => {
      try {
        const cats = await getServiceCategories();
        const found = cats.find((c) => c.id === categoryId);
        setCategory(found || null);

        // Build URL with location params for nearby matching
        let url = `${API_BASE}/partners/by-category/${categoryId}`;
        const params = new URLSearchParams();
        if (location?.lat && location?.lng) {
          params.set("lat", String(location.lat));
          params.set("lng", String(location.lng));
          params.set("radius", "50");
        }
        // Pass customer city so backend can match partners by declared service city
        const customerCity = user?.city || user?.state || "";
        if (customerCity) {
          params.set("city", customerCity);
        }
        const qs = params.toString();
        if (qs) url += `?${qs}`;

        const res = await fetch(url);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setPartners(json.data);
        }
      } catch {
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [categoryId, location, user?.city, user?.state]);



  /* ── Booking handler ────────────────────────────────── */
  const handleBook = useCallback(
    async (partner: PartnerData) => {
      if (!category) return;
      setBookingLoading(true);
      try {
        const partnerPrice = partner.service_charges ? parseInt(partner.service_charges, 10) : 499;
        const amount = isNaN(partnerPrice) ? 499 : partnerPrice;
        
        const booking = await createBooking({
          service_category_id: category.id,
          partner_id: partner.id,
          address: location?.address || user?.default_address || user?.city || "Customer address",
          amount: amount,
          scheduled_at: new Date(Date.now() + 86400000).toISOString(),
          notes: `Booking for ${category.name} with ${partner.name || "Partner"}`,
          user_lat: location?.lat,
          user_lng: location?.lng,
          lat: location?.lat,
          lng: location?.lng,
        });
        toast.success(`Booked! Finding ${partner.name || "partner"}…`);
        setBookingPartner(null);
        navigate(`/customer/track/${booking.id}`);
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Failed to create booking");
      } finally {
        setBookingLoading(false);
      }
    },
    [category, user, location, navigate]
  );



  /* ── Derived data ───────────────────────────────────── */
  const meta = category
    ? ICON_MAP[category.name.toLowerCase()] || { icon: MoreHorizontal, color: "text-primary", bg: "bg-primary/10", accent: "#0d8c36", markerColor: "#0d8c36" }
    : { icon: MoreHorizontal, color: "text-primary", bg: "bg-primary/10", accent: "#0d8c36", markerColor: "#0d8c36" };
  const CategoryIcon = meta.icon;
  const availablePartners = partners.filter((p) => p.is_available);
  const offlinePartners = partners.filter((p) => !p.is_available);

  /* ── Loading state ──────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="w-9 h-9 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Finding nearby professionals…</p>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="text-center py-24">
        <p className="text-muted-foreground mb-4">Service category not found.</p>
        <Link to="/customer" className="text-primary text-sm font-semibold">← Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header bar */}
      <div className="flex items-center gap-3 mb-5">
        <Link
          to="/customer"
          className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-accent transition shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${meta.bg} shrink-0`}>
          <CategoryIcon className={`w-6 h-6 ${meta.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-[22px] font-bold leading-tight">{category.name}</h1>
          <p className="text-xs text-muted-foreground truncate">{category.description}</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground bg-accent/50 px-3 py-1.5 rounded-full">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>{partners.length} nearby</span>
        </div>
      </div>

      {/* Partner list panel */}
      <div className="w-full max-w-7xl mx-auto space-y-4 pb-6">
          {/* Available partners */}
          {availablePartners.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 font-bold text-sm mb-3">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-green-700">Available Now</span>
                <span className="text-muted-foreground font-normal">({availablePartners.length})</span>
              </h2>
              <div className="space-y-3">
                {availablePartners.map((p) => (
                  <PartnerCard
                    key={p.id}
                    partner={p}
                    accent={meta.accent}
                    onBook={() => setBookingPartner(p)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Offline partners */}
          {offlinePartners.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 font-bold text-sm mb-3 text-muted-foreground">
                <Clock className="w-4 h-4" />
                Currently Offline
                <span className="font-normal">({offlinePartners.length})</span>
              </h2>
              <div className="space-y-3">
                {offlinePartners.map((p) => (
                  <PartnerCard
                    key={p.id}
                    partner={p}
                    accent={meta.accent}
                    disabled
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {partners.length === 0 && (
            <div className="bg-white rounded-2xl border border-border p-10 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <XCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-lg">No partners nearby</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                There are no {category.name} professionals in your area right now. Try again later.
              </p>
              <Link
                to="/customer"
                className="mt-5 inline-block px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold"
              >
                Browse Other Services
              </Link>
            </div>
          )}
        </div>

      {/* Booking confirmation dialog */}
      <Dialog open={!!bookingPartner} onOpenChange={(open) => !open && setBookingPartner(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">Confirm Booking</DialogTitle>
          </DialogHeader>
          {bookingPartner && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-xl" style={{ backgroundColor: `${meta.accent}08` }}>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
                  style={{ background: `linear-gradient(135deg, ${meta.accent}, ${meta.accent}cc)` }}
                >
                  {(bookingPartner.name || "P").charAt(0)}
                </div>
                <div>
                  <p className="font-bold">{bookingPartner.name || "Partner"}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {bookingPartner.rating || "New"} • {bookingPartner.total_jobs} jobs completed
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-accent/30 rounded-xl p-3">
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">Service</p>
                  <p className="font-bold text-sm mt-0.5">{category.name}</p>
                </div>
                <div className="bg-accent/30 rounded-xl p-3">
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">Estimated</p>
                  <p className="font-bold text-sm mt-0.5 text-primary">₹{bookingPartner?.service_charges || 499}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-green-50 px-3 py-2 rounded-lg">
                <Shield className="w-3.5 h-3.5 text-green-600" />
                <span>Background verified & trained professional</span>
              </div>
            </div>
          )}
          <DialogFooter className="flex gap-2 sm:gap-2">
            <button
              onClick={() => setBookingPartner(null)}
              className="flex-1 px-4 py-2.5 text-sm border border-border rounded-xl font-medium hover:bg-accent transition"
            >
              Cancel
            </button>
            <button
              onClick={() => bookingPartner && handleBook(bookingPartner)}
              disabled={bookingLoading}
              className="flex-1 px-4 py-2.5 text-sm bg-primary text-white rounded-xl font-bold disabled:opacity-50 hover:opacity-90 transition"
            >
              {bookingLoading ? "Booking…" : "Confirm Booking"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ── Partner Card ─────────────────────────────────────────── */
function PartnerCard({
  partner,
  accent,
  onBook,
  disabled,
}: {
  partner: PartnerData;
  accent: string;
  onBook?: () => void;
  disabled?: boolean;
}) {
  return (
    <div
      id={`partner-${partner.id}`}
      className={`relative flex items-start gap-4 bg-white rounded-2xl p-4 border-2 transition-all duration-200 cursor-pointer border-transparent shadow-[0_1px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${disabled ? "opacity-50" : ""}`}
    >
      {/* Avatar */}
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0"
        style={{ background: `linear-gradient(135deg, ${accent}, ${accent}bb)` }}
      >
        {(partner.name || "P").charAt(0)}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-[15px] truncate">{partner.name || "Partner"}</h3>
          {partner.is_available && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-700">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              Online
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-foreground">{partner.rating || "New"}</span>
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="w-3 h-3" />
            {partner.total_jobs} jobs
          </span>
          {partner.city && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {partner.city}
            </span>
          )}
          {partner.distance_km != null && (
            <span className="flex items-center gap-1 text-primary font-semibold">
              <Navigation className="w-3 h-3" />
              {partner.distance_km} km
            </span>
          )}
          {partner.experience_years != null && partner.experience_years > 0 && (
            <span>{partner.experience_years}y exp</span>
          )}
          {partner.service_charges && (
            <span className="flex items-center gap-1 font-semibold text-primary">
              ₹{partner.service_charges}
            </span>
          )}
        </div>

        {partner.bio && (
          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-1">{partner.bio}</p>
        )}
      </div>

      {/* Book button */}
      {!disabled && onBook && (
        <button
          onClick={(e) => { e.stopPropagation(); onBook(); }}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shrink-0 hover:opacity-90 transition shadow-sm"
          style={{ backgroundColor: accent }}
        >
          Book
        </button>
      )}
      {disabled && (
        <span className="text-xs text-muted-foreground font-medium bg-muted px-3 py-1.5 rounded-full shrink-0">
          Offline
        </span>
      )}
    </div>
  );
}
