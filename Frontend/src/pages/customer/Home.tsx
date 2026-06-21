import { useEffect, useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Sparkles, Wrench, Zap, Wind, Paintbrush, MoreHorizontal, Calendar, Tag,
  ChevronRight, MapPin, Star, Heart, Headphones, ShieldCheck, ClipboardList, MessageCircle, Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useCustomerBookings, savedServices, type Booking } from "@/lib/customer-store";
import { useAuth } from "@/context/AuthContext";
import { createBooking, cancelBooking, getServiceCategories, ApiError, type ServiceCategory } from "@/lib/api";
import { useLocationTracker } from "@/lib/useLocationTracker";
import { findNearestPartners, type NearestPartner } from "@/lib/aiApi";

const LiveMap = lazy(() => import("@/components/LiveMap"));

const ICON_MAP: Record<string, { icon: typeof Sparkles; color: string }> = {
  cleaning: { icon: Sparkles, color: "text-yellow-600 bg-yellow-50" },
  plumbing: { icon: Wrench, color: "text-blue-600 bg-blue-50" },
  electrical: { icon: Zap, color: "text-amber-600 bg-amber-50" },
  "ac repair": { icon: Wind, color: "text-purple-600 bg-purple-50" },
  carpentry: { icon: Wrench, color: "text-blue-600 bg-blue-50" },
  painting: { icon: Paintbrush, color: "text-rose-600 bg-rose-50" },
};

export default function CustomerHome() {
  const { user } = useAuth();
  const { bookings, loading: bookingsLoading, refresh } = useCustomerBookings();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [bookingCategory, setBookingCategory] = useState<ServiceCategory | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const name = user?.name?.split(" ")[0] || "there";
  const [tab, setTab] = useState<Booking["status"]>("upcoming");
  const filtered = bookings.filter((b) => b.status === tab);
  const [nearbyCount, setNearbyCount] = useState<number | null>(null);
  const [nearbyPartners, setNearbyPartners] = useState<NearestPartner[]>([]);

  // AI: Get user location for nearby partners
  const { position } = useLocationTracker({ enabled: true, sendToApi: true, intervalMs: 30000 });

  useEffect(() => {
    getServiceCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // AI: Find nearby partners when position is available
  useEffect(() => {
    if (position) {
      findNearestPartners(position.latitude, position.longitude, 20, 50)
        .then((partners) => {
          setNearbyCount(partners.length);
          setNearbyPartners(partners);
        })
        .catch(() => {
          setNearbyCount(null);
          setNearbyPartners([]);
        });
    }
  }, [position?.latitude, position?.longitude]);

  const handleBook = async (category: ServiceCategory) => {
    setBookingLoading(true);
    try {
      await createBooking({
        service_category_id: category.id,
        address: user?.default_address || user?.city || "Customer address",
        amount: 499,
        scheduled_at: new Date(Date.now() + 86400000).toISOString(),
        notes: `Booking for ${category.name}`,
        // AI: Include location for smart dispatch
        lat: position?.latitude,
        lng: position?.longitude,
      });
      toast.success(`${category.name} booked successfully! AI is finding the best partner for you.`);
      setBookingCategory(null);
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create booking");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_320px] gap-6">
      <div className="space-y-6">
        {/* Greeting + categories */}
        <section>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Hello, {name}! 👋</h1>
              <p className="text-muted-foreground text-sm">What service do you need today?</p>
            </div>
            {nearbyCount != null && nearbyCount > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
                <Users className="w-3.5 h-3.5" />
                {nearbyCount} partner{nearbyCount > 1 ? "s" : ""} nearby
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 md:grid-cols-6 gap-3">
            {categories.map((c) => {
              const meta = ICON_MAP[c.name.toLowerCase()] || { icon: MoreHorizontal, color: "text-primary bg-accent/60" };
              const Icon = meta.icon;
              return (
                <button
                  key={c.id}
                  onClick={() => setBookingCategory(c)}
                  className="p-3 rounded-xl border border-border bg-card hover:border-primary transition flex flex-col items-center text-center gap-2"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${meta.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">{c.name}</span>
                </button>
              );
            })}
          </div>

          <Dialog open={!!bookingCategory} onOpenChange={(open) => !open && setBookingCategory(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Book {bookingCategory?.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Confirm your booking for tomorrow. A partner will be assigned shortly.
              </p>
              <p className="text-sm font-semibold">Estimated: ₹499</p>
              <DialogFooter>
                <button onClick={() => setBookingCategory(null)} className="px-4 py-2 text-sm border border-border rounded-lg">Cancel</button>
                <button
                  onClick={() => bookingCategory && handleBook(bookingCategory)}
                  disabled={bookingLoading}
                  className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg font-semibold disabled:opacity-50"
                >
                  {bookingLoading ? "Booking…" : "Confirm Booking"}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>

        {/* AI: Live Map of Nearby Partners — always visible */}
        <section className="bg-card border border-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">Nearby Service Partners</h2>
              <p className="text-xs text-muted-foreground font-medium">
                {position ? "Showing real-time availability in your area" : "Allow location access to see partners near you"}
              </p>
            </div>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${
              position
                ? "bg-emerald-500/10 text-emerald-600 animate-pulse"
                : "bg-muted text-muted-foreground"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${position ? "bg-emerald-500" : "bg-muted-foreground"}`} />
              {position ? "Live Map" : "Waiting for GPS"}
            </span>
          </div>
          <Suspense fallback={<div className="h-[260px] rounded-xl bg-accent/20 animate-pulse flex items-center justify-center text-sm text-muted-foreground">Loading Map...</div>}>
            <LiveMap
              markers={[
                // Show user location if GPS granted
                ...(position ? [{
                  id: "me",
                  latitude: position.latitude,
                  longitude: position.longitude,
                  type: "me" as const,
                  label: "Your Location",
                }] : []),
                // Show nearby partners
                ...nearbyPartners.map((p) => ({
                  id: p.partner_id,
                  latitude: p.latitude,
                  longitude: p.longitude,
                  type: "partner" as const,
                  label: `Partner (${p.distance_km.toFixed(1)} km away)`,
                })),
              ]}
              // Default to Delhi if GPS not yet available
              center={!position ? [28.6139, 77.209] : undefined}
              zoom={!position ? 11 : undefined}
              height="260px"
            />
          </Suspense>
          {!position && (
            <p className="text-[11px] text-muted-foreground text-center pt-1">
              📍 Enable location in your browser to see partners close to you
            </p>
          )}
        </section>

        {/* My bookings */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">My Bookings</h2>
            <Link to="/customer/bookings" className="text-xs text-primary font-medium inline-flex items-center gap-1">
              View All Bookings <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-3 flex gap-1 border-b border-border">
            {([
              ["upcoming", "Upcoming"],
              ["in_progress", "In Progress"],
              ["completed", "Completed"],
              ["cancelled", "Cancelled"],
            ] as const).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`px-3 py-2 text-xs font-medium border-b-2 -mb-px ${
                  tab === k ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {bookingsLoading && <div className="text-sm text-muted-foreground text-center py-8">Loading bookings…</div>}
            {!bookingsLoading && filtered.length === 0 && (
              <div className="text-sm text-muted-foreground text-center py-8">No bookings here yet.</div>
            )}
            {filtered.map((b) => (
              <BookingCard key={b.id} booking={b} onCancelled={refresh} />
            ))}
          </div>
        </section>

        {/* Saved Services */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Saved Services</h2>
            <Link to="/customer/saved" className="text-xs text-primary font-medium inline-flex items-center gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
            {savedServices.map((s) => (
              <div key={s.id} className="p-3 rounded-xl border border-border hover:border-primary transition">
                <div className="flex items-start justify-between">
                  <Wrench className="w-5 h-5 text-primary" />
                  <button onClick={() => toast.success(`${s.name} removed from saved`)}>
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                  </button>
                </div>
                <div className="mt-2 text-sm font-semibold">{s.name}</div>
                <div className="text-[11px] text-muted-foreground">{s.desc}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-sm font-bold">₹{s.price}</div>
                  <button
                    onClick={() => toast.success(`Booking ${s.name}...`)}
                    className="text-[10px] px-2 py-1 rounded bg-primary text-primary-foreground font-semibold"
                  >
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Safety banner */}
        <section className="bg-accent rounded-2xl p-5 flex items-center gap-4">
          <ShieldCheck className="w-10 h-10 text-primary shrink-0" />
          <div className="flex-1">
            <div className="font-semibold">Your Safety, Our Priority</div>
            <div className="text-xs text-muted-foreground">All our partners are background verified and trained.</div>
          </div>
          <button
            onClick={() => toast.message("Learn more about our safety standards")}
            className="text-xs px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold"
          >
            Learn More
          </button>
        </section>
      </div>

      {/* Right column */}
      <aside className="space-y-4">
        {/* Offer */}
        <div className="bg-gradient-to-br from-primary/10 to-accent rounded-2xl p-5 relative overflow-hidden">
          <Tag className="absolute right-3 top-3 w-16 h-16 text-primary/20" />
          <div className="text-xs font-semibold text-primary">🎉 First Booking Offer!</div>
          <div className="text-2xl font-bold mt-1">Flat 10% OFF</div>
          <div className="text-xs text-muted-foreground">On your first booking</div>
          <div className="mt-3 inline-block px-3 py-1 rounded-md bg-card border border-dashed border-primary text-xs font-mono">
            Code: FIRST10
          </div>
          <button
            onClick={() => {
              navigator.clipboard?.writeText("FIRST10");
              toast.success("Promo code copied!");
            }}
            className="mt-3 w-full py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold"
          >
            Copy & Apply
          </button>
          <div className="mt-2 text-[10px] text-muted-foreground text-center">Valid for next 7 days</div>
        </div>

        {/* Quick actions */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-bold mb-3">Quick Actions</h3>
          {[
            { icon: Calendar, t: "Book a New Service", d: "Schedule a service", onClick: () => toast.message("Service catalog coming soon") },
            { icon: ClipboardList, t: "Track Existing Booking", d: "Check booking status", onClick: () => toast.message("Tracking coming soon") },
            { icon: Star, t: "Share Feedback", d: "Help us improve", onClick: () => toast.success("Thanks for the feedback!") },
          ].map((q, i) => (
            <button key={i} onClick={q.onClick} className="w-full flex items-center gap-3 py-2 hover:bg-accent/40 rounded-lg px-2">
              <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
                <q.icon className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-semibold">{q.t}</div>
                <div className="text-[11px] text-muted-foreground">{q.d}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}
          <Link to="/customer/support" className="w-full flex items-center gap-3 py-2 hover:bg-accent/40 rounded-lg px-2">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center">
              <Headphones className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <div className="text-sm font-semibold">Need Help?</div>
              <div className="text-[11px] text-muted-foreground">Contact support</div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        </div>

        {/* Need help */}
        <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
            <Headphones className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-sm">Need Help?</div>
            <div className="text-[11px] text-muted-foreground">Our support team is here to help you anytime.</div>
            <Link to="/customer/support" className="mt-2 inline-block text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-semibold">
              Contact Support
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

function BookingCard({ booking, onCancelled }: { booking: Booking; onCancelled: () => void }) {
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelBooking(booking.id);
      toast.success("Booking cancelled successfully");
      onCancelled();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  const statusColors: Record<Booking["status"], string> = {
    upcoming: "bg-blue-50 text-blue-700",
    in_progress: "bg-amber-50 text-amber-700",
    completed: "bg-green-50 text-green-700",
    cancelled: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="grid md:grid-cols-[1fr_1.2fr_180px_auto] gap-4 p-3 rounded-xl border border-border items-center">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <div className="font-semibold text-sm">{booking.service}</div>
          <div className="text-[11px] text-muted-foreground">Booking ID: {booking.id}</div>
          <div className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
            <Calendar className="w-3 h-3" /> {booking.date} • {booking.time}
          </div>
          <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[booking.status]}`}>
            {booking.status.replace("_", " ")}
          </span>
        </div>
      </div>
      <div className="text-xs">
        <div className="text-muted-foreground">Service Address</div>
        <div className="inline-flex items-start gap-1 mt-1">
          <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
          <span>{booking.address}</span>
        </div>
      </div>
      <div className="text-xs">
        <div className="text-muted-foreground">Professional</div>
        <div className="mt-1 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
            {booking.professional.name.charAt(0)}
          </div>
          <div>
            <div className="font-medium">{booking.professional.name}</div>
            <div className="text-[10px] inline-flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {booking.professional.rating}
            </div>
          </div>
        </div>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <button className="px-3 py-2 text-xs rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1">
            View Details <ChevronRight className="w-3 h-3" />
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{booking.service}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Booking ID</span><span className="font-medium">{booking.id}</span></div>
            <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Date &amp; Time</span><span className="font-medium">{booking.date} • {booking.time}</span></div>
            <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Amount</span><span className="font-medium">₹{booking.price}</span></div>
            <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Status</span><span className="font-medium capitalize">{booking.status.replace("_", " ")}</span></div>
          </div>
          <DialogFooter>
            <button onClick={() => toast.success("Calling professional...")} className="px-3 py-2 text-xs rounded-lg border border-border inline-flex items-center gap-1">
              <Headphones className="w-3 h-3" /> Call
            </button>
            <button onClick={() => toast.message("Chat opened")} className="px-3 py-2 text-xs rounded-lg border border-border inline-flex items-center gap-1">
              <MessageCircle className="w-3 h-3" /> Chat
            </button>
            {booking.status === "upcoming" && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="px-3 py-2 text-xs rounded-lg bg-destructive text-destructive-foreground font-semibold disabled:opacity-50"
              >
                {cancelling ? "Cancelling…" : "Cancel Booking"}
              </button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
