import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, Phone, MessageSquare, Star, MapPin, Clock,
  CheckCircle2, Loader2, Navigation, Package, ShieldCheck,
} from "lucide-react";
import LiveMap from "@/components/LiveMap";
import { getBookingLive, getBooking, type LiveBookingData, type ApiBooking, ApiError } from "@/lib/api";

type StatusStep = {
  key: string;
  label: string;
  icon: typeof Package;
};

const STATUS_STEPS: StatusStep[] = [
  { key: "pending", label: "Placed", icon: Package },
  { key: "accepted", label: "Accepted", icon: CheckCircle2 },
  { key: "in_progress", label: "On the Way", icon: Navigation },
  { key: "completed", label: "Delivered", icon: CheckCircle2 },
];

function getStepIndex(status: string): number {
  const map: Record<string, number> = {
    pending: 0,
    accepted: 1,
    on_the_way: 2,
    in_progress: 2,
    completed: 3,
  };
  return map[status] ?? 0;
}

function getStatusText(status: string): string {
  switch (status) {
    case "pending": return "Finding a partner…";
    case "accepted": return "Partner is assigned";
    case "on_the_way": return "Partner is on the way";
    case "in_progress": return "Service in progress";
    case "completed": return "Service Delivered ✅";
    case "cancelled": return "Booking Cancelled";
    default: return "Tracking…";
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case "pending": return "text-amber-600";
    case "accepted":
    case "on_the_way":
    case "in_progress": return "text-primary";
    case "completed": return "text-green-600";
    case "cancelled": return "text-rose-600";
    default: return "text-muted-foreground";
  }
}

export default function TrackBooking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [liveData, setLiveData] = useState<LiveBookingData | null>(null);
  const [booking, setBooking] = useState<ApiBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch full booking details once
  useEffect(() => {
    if (!id) return;
    getBooking(id)
      .then((b) => {
        setBooking(b);
        setLiveData({
          id: b.id,
          status: b.status,
          user_lat: b.user_lat ?? null,
          user_lng: b.user_lng ?? null,
          partner_lat: b.partner_lat ?? null,
          partner_lng: b.partner_lng ?? null,
          partner_updated_at: b.partner_updated_at ?? null,
          partner_id: b.partner_id ?? null,
          customer_id: b.customer_id,
        });
      })
      .catch(() => toast.error("Failed to load booking"))
      .finally(() => setLoading(false));
  }, [id]);

  // Poll live data every 3 seconds
  useEffect(() => {
    if (!id) return;

    const poll = async () => {
      try {
        const data = await getBookingLive(id);
        setLiveData(data);

        // Also refresh booking details if status changed
        if (booking && data.status !== booking.status) {
          const updated = await getBooking(id);
          setBooking(updated);
        }
      } catch {
        // Silently ignore polling errors
      }
    };

    intervalRef.current = setInterval(poll, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id, booking]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading tracking info…</p>
      </div>
    );
  }

  if (!liveData || !booking) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-3">Booking not found.</p>
        <Link to="/customer" className="text-primary text-sm font-medium">← Back to Home</Link>
      </div>
    );
  }

  const status = liveData.status;
  const currentStep = getStepIndex(status);
  const userPos: [number, number] | null =
    liveData.user_lat != null && liveData.user_lng != null
      ? [liveData.user_lat, liveData.user_lng]
      : null;
  const partnerPos: [number, number] | null =
    liveData.partner_lat != null && liveData.partner_lng != null
      ? [liveData.partner_lat, liveData.partner_lng]
      : null;

  const isActive = ["pending", "accepted", "on_the_way", "in_progress"].includes(status);

  return (
    <div className="max-w-7xl w-full mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/customer"
          className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-accent"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold">Live Tracking</h1>
          <p className="text-xs text-muted-foreground">
            {booking.category?.name || "Service"} • #{booking.id.slice(0, 8)}
          </p>
        </div>
      </div>



      {/* Map */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <div>
          <LiveMap
            userLatLng={userPos}
            partnerLatLng={partnerPos}
            className="h-[350px] lg:h-[450px]"
          />

          {/* Status Timeline */}
          <div className="bg-card border border-border rounded-2xl p-5 mt-4">
            <h3 className="font-semibold text-sm mb-4">Order Status</h3>
            <div className="flex items-center justify-between">
              {STATUS_STEPS.map((step, i) => {
                const isDone = i <= currentStep;
                const isCurrentStep = i === currentStep;
                const Icon = step.icon;
                return (
                  <div key={step.key} className="flex flex-col items-center gap-1.5 flex-1 relative">
                    {i > 0 && (
                      <div
                        className={`absolute top-4 -left-1/2 w-full h-0.5 ${
                          i <= currentStep ? "bg-primary" : "bg-border"
                        }`}
                        style={{ zIndex: 0 }}
                      />
                    )}
                    <div
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isDone
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      } ${isCurrentStep ? "ring-4 ring-primary/20 scale-110" : ""}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[10px] font-medium ${
                        isDone ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Partner info */}
          {booking.partner && (
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-3">Your Partner</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-bold text-lg">
                  {booking.partner.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{booking.partner.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {booking.partner.rating || "New"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => toast(`Calling ${booking.partner!.phone}`)}
                  className="flex-1 py-2 border border-border rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-accent"
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </button>
                <button
                  onClick={() => toast("Chat opened")}
                  className="flex-1 py-2 border border-border rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-accent"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Chat
                </button>
              </div>
            </div>
          )}

          {/* Booking details */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold text-sm mb-3">Booking Details</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service</span>
                <span className="font-medium">{booking.category?.name || "Service"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold text-primary">₹{booking.amount || 0}</span>
              </div>
              {booking.address && (
                <div className="flex items-start gap-2 pt-2 border-t border-border">
                  <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  <span className="text-xs text-muted-foreground">{booking.address}</span>
                </div>
              )}
              {booking.scheduled_at && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(booking.scheduled_at).toLocaleString()}
                </div>
              )}
            </div>
          </div>

          {/* OTP Verification */}
          {isActive && (
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" />Share OTP with Partner</h3>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                Tell this 4-digit OTP to the Partner. The OTP must be verified by the Partner both when starting the service and when completing the service to confirm the work has been completed successfully.
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-background border border-border rounded-lg p-3 text-center">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Start OTP</p>
                  <p className="text-2xl font-bold tracking-widest text-primary">{liveData.start_otp || "----"}</p>
                </div>
                <div className="bg-background border border-border rounded-lg p-3 text-center">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Complete OTP</p>
                  <p className="text-2xl font-bold tracking-widest text-primary">{liveData.complete_otp || "----"}</p>
                </div>
              </div>
            </div>
          )}

          {/* Completed state */}
          {status === "completed" && (
            <div className="bg-gradient-to-br from-green-50 to-accent border border-green-200 rounded-2xl p-5 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <p className="font-bold text-lg text-green-700">Service Delivered!</p>
              <p className="text-xs text-muted-foreground mt-1">
                Thank you for using QuickMate
              </p>
              <button
                onClick={() => navigate("/customer")}
                className="mt-4 w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
              >
                Back to Home
              </button>
            </div>
          )}

          {/* Cancelled state */}
          {status === "cancelled" && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center">
              <p className="font-bold text-rose-700">Booking Cancelled</p>
              <button
                onClick={() => navigate("/customer")}
                className="mt-3 w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
              >
                Back to Home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
