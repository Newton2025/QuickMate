import { Link, useNavigate } from "react-router-dom";
import { MapPin, Zap, Wrench, Fan, Lightbulb, Shield, Clock, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useJobs, acceptJob, rejectJob } from "@/lib/partner-store";
import { Card } from "@/layouts/PartnerLayout";
import { ApiError } from "@/lib/api";

const iconMap = { zap: Zap, wrench: Wrench, fan: Fan, lightbulb: Lightbulb, shield: Shield };
const colorMap = { zap: "text-primary bg-accent", wrench: "text-amber-600 bg-amber-100", fan: "text-blue-600 bg-blue-100", lightbulb: "text-violet-600 bg-violet-100", shield: "text-rose-600 bg-rose-100" };

export default function JobRequests() {
  const navigate = useNavigate();
  const { jobs, loading, refresh } = useJobs();
  const pending = jobs.filter((j) => j.status === "new");

  const handleAccept = async (id: string) => {
    try {
      await acceptJob(id);
      await refresh();
      toast.success("Job accepted!");
      navigate(`/partner/job/${id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to accept");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectJob(id);
      await refresh();
      toast("Job rejected");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to reject");
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Job Requests</h1>
        <p className="text-sm text-muted-foreground">{pending.length} new requests near you.</p>
      </div>

      {loading && <Card><p className="text-center text-muted-foreground py-10">Loading…</p></Card>}

      {!loading && pending.length === 0 && (
        <Card><p className="text-center text-muted-foreground py-10">No new job requests right now. Check back later!</p></Card>
      )}

      <div className="space-y-4">
        {pending.map((j) => {
          const Icon = iconMap[j.iconKey];
          return (
            <Card key={j.id}>
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${colorMap[j.iconKey]}`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <p className="font-semibold">{j.title}</p>
                      <p className="text-xs text-muted-foreground">{j.serviceType}</p>
                    </div>
                    <p className="text-xl font-bold text-primary">₹{j.price}</p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{j.description}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" /><span className="truncate">{j.address}</span></div>
                    <div className="flex items-center gap-1"><Clock className="w-3 h-3 text-primary" />{j.time}</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => handleReject(j.id)}
                  className="flex-1 py-2.5 border border-rose-300 text-rose-700 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
                  <XCircle className="w-4 h-4" /> Reject
                </button>
                <Link to={`/partner/job/${j.id}`} className="flex-1 py-2.5 border border-border rounded-lg text-sm font-semibold flex items-center justify-center gap-2">View Details</Link>
                <button onClick={() => handleAccept(j.id)}
                  className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Accept
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
