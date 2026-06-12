import { toast } from "sonner";
import { MapPin, Plus, Home, Briefcase, Edit, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Addresses() {
  const [addresses, setAddresses] = useState<{ id: number; type: string; address: string; default: boolean }[]>([]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">My Addresses</h1>
          <p className="text-sm text-muted-foreground">Manage your saved addresses.</p>
        </div>
        <button onClick={() => toast.message("Add address coming soon")} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          <Plus className="w-4 h-4" /> Add Address
        </button>
      </div>
      {addresses.length === 0 && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm font-medium text-muted-foreground">No saved addresses yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Add your home, office, or other frequently used addresses.</p>
        </div>
      )}
      <div className="space-y-3">
        {addresses.map((a) => (
          <div key={a.id} className="p-4 rounded-2xl border border-border bg-card flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shrink-0">
              {a.type === "Home" ? <Home className="w-5 h-5 text-primary" /> : <Briefcase className="w-5 h-5 text-primary" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{a.type}</span>
                {a.default && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Default</span>}
              </div>
              <div className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary" /> {a.address}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toast.message("Edit address")} className="p-1.5 rounded-lg hover:bg-accent"><Edit className="w-4 h-4 text-muted-foreground" /></button>
              <button onClick={() => { setAddresses(prev => prev.filter(x => x.id !== a.id)); toast.success("Address removed"); }} className="p-1.5 rounded-lg hover:bg-accent"><Trash2 className="w-4 h-4 text-destructive" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
