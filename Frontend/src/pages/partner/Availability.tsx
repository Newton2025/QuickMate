import { useState } from "react";
import { toast } from "sonner";
import { Card } from "@/layouts/PartnerLayout";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM"];

export default function Availability() {
  const [activeDays, setActiveDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [activeSlots, setActiveSlots] = useState<string[]>(["9:00 AM", "10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM"]);

  const toggleDay = (d: string) => setActiveDays(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);
  const toggleSlot = (s: string) => setActiveSlots(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Availability</h1><p className="text-sm text-muted-foreground">Set when you're available to take jobs.</p></div>

      <Card>
        <h3 className="font-semibold mb-3">Working Days</h3>
        <div className="flex gap-2 flex-wrap">
          {DAYS.map((d) => (
            <button key={d} onClick={() => toggleDay(d)}
              className={`w-12 h-12 rounded-xl text-sm font-semibold transition ${activeDays.includes(d) ? "bg-primary text-primary-foreground" : "border border-border"}`}>
              {d}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold mb-3">Available Time Slots</h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {SLOTS.map((s) => (
            <button key={s} onClick={() => toggleSlot(s)}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition ${activeSlots.includes(s) ? "bg-primary text-primary-foreground" : "border border-border"}`}>
              {s}
            </button>
          ))}
        </div>
      </Card>

      <button onClick={() => toast.success("Availability saved!")} className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold">
        Save Availability
      </button>
    </div>
  );
}
