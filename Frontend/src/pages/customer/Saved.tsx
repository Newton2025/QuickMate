import { toast } from "sonner";
import { savedServices } from "@/lib/customer-store";
import { Heart, Wrench } from "lucide-react";

export default function Saved() {
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">Saved Services</h1>
      <p className="text-sm text-muted-foreground">Your favourite services, bookmarked for quick access.</p>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {savedServices.map((s) => (
          <div key={s.id} className="p-4 rounded-2xl border border-border bg-card hover:border-primary transition">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center"><Wrench className="w-5 h-5 text-primary" /></div>
              <button onClick={() => toast.success(`${s.name} removed`)}><Heart className="w-4 h-4 text-rose-500 fill-rose-500" /></button>
            </div>
            <div className="mt-3 font-semibold text-sm">{s.name}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{s.desc}</div>
            <div className="mt-3 flex items-center justify-between">
              <div className="font-bold">₹{s.price}</div>
              <button onClick={() => toast.success(`Booking ${s.name}...`)} className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold">Book</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
