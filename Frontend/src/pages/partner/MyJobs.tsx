import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useJobs } from "@/lib/partner-store";

const statusColors: Record<string, string> = {
  new: "bg-blue-50 text-blue-700",
  accepted: "bg-amber-50 text-amber-700",
  ongoing: "bg-purple-50 text-purple-700",
  active: "bg-orange-50 text-orange-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-rose-50 text-rose-700",
  rejected: "bg-gray-50 text-gray-700",
};

export default function MyJobs() {
  const { jobs, loading } = useJobs();
  const active = jobs.filter((j) => j.status !== "new");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">My Jobs</h1>
        <p className="text-sm text-muted-foreground">All your accepted and completed jobs.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {loading && <div className="p-10 text-center text-muted-foreground text-sm">Loading…</div>}
        {!loading && active.map((j, i) => (
          <div key={j.id} className={`p-4 flex items-center gap-3 ${i < active.length - 1 ? "border-b border-border" : ""}`}>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{j.title}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{j.address}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{j.time} • ₹{j.price}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${statusColors[j.status] || "bg-muted"}`}>{j.status}</span>
              <Link to={`/partner/job/${j.id}`} className="text-xs px-3 py-1.5 border border-border rounded-lg">View</Link>
            </div>
          </div>
        ))}
        {!loading && active.length === 0 && (
          <div className="p-10 text-center text-muted-foreground text-sm">No jobs yet. Accept a job request to get started!</div>
        )}
      </div>
    </div>
  );
}
