import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Briefcase, Clock, CheckCircle2, Star, Zap, Wrench, Fan, Lightbulb, Shield, MapPin, User, Radio } from "lucide-react";
import { toast } from "sonner";
import { StatCard, Card } from "@/layouts/PartnerLayout";
import { useJobs, acceptJob } from "@/lib/partner-store";
import { useAuth } from "@/context/AuthContext";
import { getPaymentTransactions, ApiError } from "@/lib/api";
import { useLocationTracker } from "@/lib/useLocationTracker";
import { useWebSocket, type WsEvent } from "@/lib/useWebSocket";

const LiveMap = lazy(() => import("@/components/LiveMap"));

const iconMap = { zap: Zap, wrench: Wrench, fan: Fan, lightbulb: Lightbulb, shield: Shield };

export default function Dashboard() {
  const { jobs, loading, refresh } = useJobs();
  const { user } = useAuth();
  const newJobs = jobs.filter((j) => j.status === "new").slice(0, 4);
  const navigate = useNavigate();
  const [earnings, setEarnings] = useState(0);

  // AI: Location tracking
  const { position, isTracking, startTracking, stopTracking } = useLocationTracker({
    enabled: false,
    intervalMs: 15000,
    sendToApi: true,
  });

  // AI: WebSocket for real-time job notifications
  const { isConnected } = useWebSocket({
    rooms: user?.id ? [`partner:${user.id}`] : [],
    autoConnect: !!user?.id,
    onMessage: (event: WsEvent) => {
      if (event.type === "job_assigned") {
        toast.info("🔔 New job assigned to you!", {
          action: {
            label: "View",
            onClick: () => navigate(`/partner/job/${event.booking_id}`),
          },
        });
        refresh();
      } else if (event.type === "job_accepted") {
        toast.success("Job has been accepted!");
        refresh();
      }
    },
  });

  useEffect(() => {
    getPaymentTransactions()
      .then((data) => {
        if (data && !Array.isArray(data) && "total_earnings" in data) {
          setEarnings(data.total_earnings);
        }
      })
      .catch(() => {});
  }, [jobs]);

  const handleAccept = async (id: string) => {
    try {
      await acceptJob(id);
      toast.success("Request accepted!");
      navigate(`/partner/job/${id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to accept job");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground -mt-2">Ready to work and earn more today?</p>
        <div className="flex items-center gap-2">
          {/* AI: Live location toggle */}
          <button
            onClick={() => isTracking ? stopTracking() : startTracking()}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all ${
              isTracking
                ? "bg-primary/10 text-primary border border-primary/30"
                : "bg-muted text-muted-foreground border border-border"
            }`}
          >
            <Radio className={`w-3 h-3 ${isTracking ? "animate-pulse" : ""}`} />
            {isTracking ? "Live" : "Go Live"}
          </button>
          {/* AI: Connection status */}
          <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-amber-500"}`}
            title={isConnected ? "AI Connected" : "AI Disconnected"} />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Briefcase} label="Total Jobs" value={String(jobs.length)} sub="All Time" />
        <StatCard icon={Clock} label="Pending Jobs" value={String(jobs.filter(j => j.status === "new").length)} sub="Awaiting Action" tone="amber" />
        <StatCard icon={CheckCircle2} label="Completed Jobs" value={String(jobs.filter(j => j.status === "completed").length)} sub="All Time" tone="blue" />
        <StatCard icon={Star} label="Average Rating" value={user?.rating ? String(user.rating.toFixed(1)) : "—"} sub={`${user?.total_reviews || 0} reviews`} tone="violet" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">New Job Requests</h3>
            <Link to="/partner/job-requests" className="text-xs text-primary font-medium">View All</Link>
          </div>
          <div className="space-y-3">
            {loading && <p className="text-sm text-muted-foreground text-center py-6">Loading…</p>}
            {!loading && newJobs.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No new requests right now.</p>}
            {newJobs.map((j) => {
              const Icon = iconMap[j.iconKey];
              const colorClass = { zap: "text-primary bg-accent", wrench: "text-amber-600 bg-amber-100", fan: "text-blue-600 bg-blue-100", lightbulb: "text-violet-600 bg-violet-100", shield: "text-rose-600 bg-rose-100" }[j.iconKey];
              return (
                <div key={j.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/30 border border-border flex-wrap">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}><Icon className="w-5 h-5" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{j.title}</p>
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1"><MapPin className="w-3 h-3" />{j.address}</p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-muted-foreground">{j.time}</p>
                    <p className="font-semibold text-sm">₹{j.price}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Link to={`/partner/job/${j.id}`} className="text-[11px] px-3 py-1 border border-border rounded-md text-center">View Details</Link>
                    <button onClick={() => handleAccept(j.id)}
                      className="text-[11px] px-3 py-1 bg-primary text-primary-foreground rounded-md">Accept</button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex justify-between mb-3"><h3 className="font-semibold">Profile Summary</h3><Link to="/partner/profile" className="text-xs text-primary font-medium">View Profile</Link></div>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                <User className="w-7 h-7 text-muted-foreground/50" />
              </div>
              <div>
                <p className="font-semibold">{user?.name || "Partner"}</p>
                <p className="text-xs text-muted-foreground">{user?.city || "Set your city"}</p>
                <p className="text-xs text-muted-foreground">{user?.total_reviews || 0} reviews • ⭐ {user?.rating?.toFixed(1) || "—"}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex justify-between mb-2"><h3 className="font-semibold">Earnings Overview</h3><Link to="/partner/earnings" className="text-xs text-primary">View All</Link></div>
            <p className="text-xs text-muted-foreground">Total Earnings</p>
            <p className="text-2xl font-bold">₹{earnings}</p>
            <p className="text-xs text-muted-foreground mt-1">From completed paid jobs</p>
          </Card>

          {/* AI: Location status */}
          {isTracking && position && (
            <Card className="bg-accent/30 border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Radio className="w-4 h-4 text-primary animate-pulse" />
                <h3 className="font-semibold text-sm">Live Location Active</h3>
              </div>
              <p className="text-[11px] text-muted-foreground mb-3">
                Sharing your location with customers
              </p>
              <Suspense fallback={<div className="h-48 rounded-xl bg-accent/20 animate-pulse" />}>
                <LiveMap
                  markers={[{
                    id: "me",
                    latitude: position.latitude,
                    longitude: position.longitude,
                    type: "me",
                    label: "Your Location",
                  }]}
                  height="200px"
                  zoom={15}
                />
              </Suspense>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
