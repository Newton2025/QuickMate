import { useState } from "react";
import { useCustomerBookings, type Booking } from "@/lib/customer-store";
import { cancelBooking, ApiError } from "@/lib/api";
import { toast } from "sonner";
import { Sparkles, Calendar, MapPin, Star, ChevronRight, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

const STATUS_COLORS: Record<Booking["status"], string> = {
  upcoming: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-rose-50 text-rose-700",
};

function BookingRow({ booking, onCancelled }: { booking: Booking; onCancelled: () => void }) {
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

  return (
    <Dialog>
      <div className="p-4 rounded-xl border border-border bg-card flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="font-semibold">{booking.service}</div>
            <div className="text-xs text-muted-foreground">ID: {booking.id.slice(0, 8)}…</div>
            <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {booking.date} • {booking.time}
            </div>
            <span className={`ml-1 inline-block px-2 py-0.5 rounded text-[10px] font-medium ${STATUS_COLORS[booking.status]}`}>
              {booking.status.replace("_", " ")}
            </span>
          </div>
        </div>
        <div className="text-xs text-muted-foreground flex-1 inline-flex items-start gap-1">
          <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary" /> {booking.address}
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold">₹{booking.price}</div>
          {booking.status === "upcoming" && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="px-3 py-2 text-xs rounded-lg border border-rose-300 text-rose-700 font-semibold inline-flex items-center gap-1 disabled:opacity-50 hover:bg-rose-50 transition"
            >
              <XCircle className="w-3.5 h-3.5" />
              {cancelling ? "Cancelling…" : "Cancel"}
            </button>
          )}
          <DialogTrigger asChild>
            <button className="px-3 py-2 text-xs rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1">
              View <ChevronRight className="w-3 h-3" />
            </button>
          </DialogTrigger>
        </div>
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{booking.service}</DialogTitle>
        </DialogHeader>
        <div className="text-sm space-y-3">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Booking ID</span>
            <span className="font-medium">{booking.id}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Date &amp; Time</span>
            <span className="font-medium">{booking.date} • {booking.time}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Address</span>
            <span className="font-medium text-right max-w-[180px]">{booking.address}</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Professional</span>
            <span className="font-medium flex items-center gap-1">
              {booking.professional.name}
              {booking.professional.rating > 0 && (
                <><Star className="w-3 h-3 inline fill-yellow-400 text-yellow-400" /> {booking.professional.rating}</>
              )}
            </span>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-medium">₹{booking.price}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize ${STATUS_COLORS[booking.status]}`}>
              {booking.status.replace("_", " ")}
            </span>
          </div>
          {(booking.status === "upcoming" || booking.status === "in_progress") && (booking.start_otp || booking.complete_otp) && (
            <div className="pt-2 border-t border-border mt-2 space-y-2">
              <p className="text-xs text-muted-foreground mb-2">Share these OTPs with your partner to verify the service.</p>
              <div className="grid grid-cols-2 gap-3">
                {booking.start_otp && (
                  <div className="bg-background border border-border rounded-lg p-2 text-center">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Start OTP</p>
                    <p className="text-lg font-bold tracking-widest text-primary">{booking.start_otp}</p>
                  </div>
                )}
                {booking.complete_otp && (
                  <div className="bg-background border border-border rounded-lg p-2 text-center">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Complete OTP</p>
                    <p className="text-lg font-bold tracking-widest text-primary">{booking.complete_otp}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {booking.status === "upcoming" && (
          <DialogFooter>
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="w-full py-2.5 rounded-lg bg-destructive text-destructive-foreground text-sm font-semibold disabled:opacity-50"
            >
              {cancelling ? "Cancelling…" : "Cancel This Booking"}
            </button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Bookings() {
  const [tab, setTab] = useState<Booking["status"] | "all">("all");
  const { bookings, loading, refresh } = useCustomerBookings();
  const list = tab === "all" ? bookings : bookings.filter((b) => b.status === tab);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">My Bookings</h1>
      <p className="text-sm text-muted-foreground">All your service bookings in one place.</p>

      <div className="mt-4 flex gap-1 border-b border-border overflow-x-auto">
        {([
          ["all", "All"],
          ["upcoming", "Upcoming"],
          ["in_progress", "In Progress"],
          ["completed", "Completed"],
          ["cancelled", "Cancelled"],
        ] as const).map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap ${
              tab === k ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {loading && <div className="text-center text-sm text-muted-foreground py-12">Loading bookings…</div>}
        {!loading && list.map((b) => (
          <BookingRow key={b.id} booking={b} onCancelled={refresh} />
        ))}
        {!loading && list.length === 0 && <div className="text-center text-sm text-muted-foreground py-12">No bookings yet.</div>}
      </div>
    </div>
  );
}
