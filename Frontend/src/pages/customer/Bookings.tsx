import { useState } from "react";
import { useCustomerBookings, type Booking } from "@/lib/customer-store";
import { Sparkles, Calendar, MapPin, Star, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Bookings() {
  const [tab, setTab] = useState<Booking["status"] | "all">("all");
  const { bookings, loading } = useCustomerBookings();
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
          <Dialog key={b.id}>
            <div className="p-4 rounded-xl border border-border bg-card flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">{b.service}</div>
                  <div className="text-xs text-muted-foreground">ID: {b.id.slice(0, 8)}…</div>
                  <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {b.date} • {b.time}
                  </div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground flex-1 inline-flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary" /> {b.address}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm font-semibold">₹{b.price}</div>
                <DialogTrigger asChild>
                  <button className="px-3 py-2 text-xs rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center gap-1">
                    View <ChevronRight className="w-3 h-3" />
                  </button>
                </DialogTrigger>
              </div>
            </div>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{b.service}</DialogTitle>
              </DialogHeader>
              <div className="text-sm space-y-2">
                <div>Date: {b.date} • {b.time}</div>
                <div>Address: {b.address}</div>
                <div>Pro: {b.professional.name} <Star className="w-3 h-3 inline fill-yellow-400 text-yellow-400" /> {b.professional.rating}</div>
                <div>Amount: ₹{b.price}</div>
                <div>Status: <span className="capitalize">{b.status.replace("_", " ")}</span></div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
        {!loading && list.length === 0 && <div className="text-center text-sm text-muted-foreground py-12">No bookings yet.</div>}
      </div>
    </div>
  );
}
