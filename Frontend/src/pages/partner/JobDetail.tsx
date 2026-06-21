import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  MapPin, Phone, MessageSquare, Calendar, Clock, ArrowLeft, ArrowRight,
  CheckCircle2, ShieldCheck, AlertTriangle, Navigation, Share2, XCircle,
  Zap, Wrench, Fan, Lightbulb, Shield, Star,
} from "lucide-react";
import { PageHeader, Card } from "@/layouts/PartnerLayout";
import { useJob, acceptJob, rejectJob, startJob, completeJob, setJobOtp, generateOtp } from "@/lib/partner-store";
import { ApiError } from "@/lib/api";
import { useLocationTracker } from "@/lib/useLocationTracker";
import { getRoute, type RouteData } from "@/lib/aiApi";
import { useWebSocket, type WsEvent } from "@/lib/useWebSocket";

const LiveMap = lazy(() => import("@/components/LiveMap"));

const iconMap = { zap: Zap, wrench: Wrench, fan: Fan, lightbulb: Lightbulb, shield: Shield };

function MapFallback() {
  return (
    <div className="w-full h-64 lg:h-80 rounded-xl bg-accent/20 border border-border flex items-center justify-center">
      <div className="text-sm text-muted-foreground animate-pulse">Loading map…</div>
    </div>
  );
}

function JobMap({
  partnerLat,
  partnerLng,
  customerLat,
  customerLng,
  routeData,
}: {
  partnerLat?: number;
  partnerLng?: number;
  customerLat?: number;
  customerLng?: number;
  routeData?: RouteData | null;
}) {
  const markers = [];

  if (partnerLat != null && partnerLng != null) {
    markers.push({
      id: "partner",
      latitude: partnerLat,
      longitude: partnerLng,
      type: "me" as const,
      label: "You",
    });
  }

  if (customerLat != null && customerLng != null) {
    markers.push({
      id: "customer",
      latitude: customerLat,
      longitude: customerLng,
      type: "customer" as const,
      label: "Customer",
    });
  }

  return (
    <Suspense fallback={<MapFallback />}>
      <LiveMap
        markers={markers}
        routeGeometry={routeData?.geometry}
        etaMin={routeData?.duration_min}
        distanceKm={routeData?.distance_km}
        height="320px"
      />
    </Suspense>
  );
}

function NewView({ job, Icon, onAccept, onReject }: { job: any; Icon: any; onAccept: () => void; onReject: () => void }) {
  const { position } = useLocationTracker({ enabled: true, sendToApi: false });
  const [routeData, setRouteData] = useState<RouteData | null>(null);

  // Fetch route when we have partner position
  useEffect(() => {
    if (position && job.customerLat && job.customerLng) {
      getRoute(position.latitude, position.longitude, job.customerLat, job.customerLng)
        .then(setRouteData)
        .catch(() => {});
    }
  }, [position?.latitude, position?.longitude, job.customerLat, job.customerLng]);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <div className="space-y-4">
        <Card>
          <h3 className="font-semibold mb-3">Customer Details</h3>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60" />
            <div className="flex-1">
              <p className="font-semibold">{job.customer.name}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {job.customer.rating} ({job.customer.reviews} Reviews)
              </p>
              <p className="text-[11px] text-muted-foreground">Member since {job.customer.memberSince}</p>
            </div>
            <button onClick={() => toast(`Calling ${job.customer.phone}`)} className="p-2 border border-border rounded-lg"><Phone className="w-4 h-4 text-primary" /></button>
            <button onClick={() => toast("Chat opened")} className="p-2 border border-border rounded-lg"><MessageSquare className="w-4 h-4 text-primary" /></button>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold mb-1">Service Request</h3>
          <p className="text-sm text-primary">{job.title}</p>
          <p className="text-sm font-medium mt-3">Description</p>
          <p className="text-sm text-muted-foreground mt-1">{job.description}</p>
        </Card>

        <Card>
          <h3 className="font-semibold mb-2 flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" />Address</h3>
          <p className="text-sm">{job.address}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {routeData ? `${routeData.distance_km.toFixed(1)} km away • ~${Math.round(routeData.duration_min)} min` : `${job.distanceKm} km away`}
          </p>
          <div className="mt-3">
            <JobMap
              partnerLat={position?.latitude}
              partnerLng={position?.longitude}
              customerLat={job.customerLat}
              customerLng={job.customerLng}
              routeData={routeData}
            />
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div><p className="text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />Request Time</p><p className="font-medium mt-0.5">{job.time}</p></div>
            <div><p className="text-muted-foreground flex items-center gap-1"><Icon className="w-3 h-3" />Service Type</p><p className="font-medium mt-0.5">{job.serviceType}</p></div>
            <div><p className="text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />Preferred Date</p><p className="font-medium mt-0.5">{job.preferredDate}</p></div>
            <div><p className="text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />Estimated Time</p><p className="font-medium mt-0.5">{job.estimatedDuration}</p></div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold mb-2">About the Job</h3>
          <ul className="space-y-1.5 text-sm">
            {job.about.map((a: string) => (
              <li key={a} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />{a}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="font-semibold text-sm flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" />Important Notes</h3>
          <p className="text-xs text-muted-foreground mt-1">{job.notes}</p>
        </Card>

        <Card>
          <h3 className="font-semibold mb-2">Estimated Earning</h3>
          <p className="text-2xl font-bold text-primary">₹{job.price}</p>
          <div className="mt-3 pt-3 border-t border-border space-y-1 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Service Charge</span><span>₹{job.serviceCharge}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Platform Fee</span><span>- ₹{job.platformFee}</span></div>
            <div className="flex justify-between pt-1 border-t border-border font-semibold"><span>You Earn</span><span>₹{job.price}</span></div>
          </div>
        </Card>

        <Card className="bg-accent/40">
          <h3 className="font-semibold text-sm flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" />Safety First</h3>
          <p className="text-xs text-muted-foreground mt-1">Wear safety gear and follow all electrical safety guidelines.</p>
        </Card>
      </div>

      <div className="lg:col-span-2 sticky bottom-0 bg-background/80 backdrop-blur border-t border-border -mx-4 lg:-mx-6 px-4 lg:px-6 py-3 flex gap-3">
        <button onClick={onReject} className="flex-1 py-3 border border-rose-300 text-rose-700 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-rose-50">
          <XCircle className="w-4 h-4" /> Reject Request
        </button>
        <button onClick={onAccept} className="flex-1 py-3 bg-primary text-primary-foreground rounded-lg font-semibold flex items-center justify-center gap-2 hover:opacity-90">
          <CheckCircle2 className="w-4 h-4" /> Accept Request
        </button>
      </div>
    </div>
  );
}

function AcceptedView({ job }: { job: any }) {
  const navigate = useNavigate();
  const { position } = useLocationTracker({ enabled: true, sendToApi: true });
  const [routeData, setRouteData] = useState<RouteData | null>(null);

  // Live route updates
  useEffect(() => {
    if (position && job.customerLat && job.customerLng) {
      getRoute(position.latitude, position.longitude, job.customerLat, job.customerLng)
        .then(setRouteData)
        .catch(() => {});
    }
  }, [position?.latitude, position?.longitude, job.customerLat, job.customerLng]);

  return (
    <div className="space-y-4">
      <Card className="bg-accent/40 border-primary/30">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-primary" />
          <div>
            <p className="font-semibold">You have accepted this request!</p>
            <p className="text-xs text-muted-foreground">Head to the customer location to start the job.</p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card>
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold">Navigate to Customer</h3>
            <div className="flex gap-3 text-xs">
              <span><span className="text-muted-foreground">ETA: </span><span className="font-semibold">{routeData ? `${Math.round(routeData.duration_min)} min` : `${job.etaMin} min`}</span></span>
              <span><span className="text-muted-foreground">Distance: </span><span className="font-semibold">{routeData ? `${routeData.distance_km.toFixed(1)} km` : `${job.distanceKm} km`}</span></span>
            </div>
          </div>
          <JobMap
            partnerLat={position?.latitude}
            partnerLng={position?.longitude}
            customerLat={job.customerLat}
            customerLng={job.customerLng}
            routeData={routeData}
          />
          <div className="mt-4">
            <p className="font-medium text-sm mb-2">Customer Location</p>
            <p className="text-sm text-muted-foreground">{job.address}</p>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="border-primary/40 bg-accent/30">
            <h3 className="font-semibold text-sm flex items-center gap-2 mb-2"><ShieldCheck className="w-4 h-4 text-primary" />Share this OTP with Customer</h3>
            <p className="text-xs text-muted-foreground mb-3">Tell this 4-digit OTP to the customer once you reach.</p>
            <div className="flex gap-2 justify-center">
              {(job.otp ?? "----").split("").map((d: string, i: number) => (
                <div key={i} className="w-12 h-14 flex items-center justify-center text-2xl font-bold border-2 border-primary/40 rounded-lg bg-background text-primary">{d}</div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-semibold mb-3">Job Accepted</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60" />
              <div>
                <p className="font-semibold text-sm">{job.customer.name}</p>
                <p className="text-[11px] text-muted-foreground">⭐ {job.customer.rating} ({job.customer.reviews} Reviews)</p>
              </div>
              <button onClick={() => toast(`Calling ${job.customer.phone}`)} className="p-2 border border-border rounded-lg"><Phone className="w-4 h-4 text-primary" /></button>
              <button onClick={() => toast("Chat opened")} className="p-2 border border-border rounded-lg"><MessageSquare className="w-4 h-4 text-primary" /></button>
            </div>
            <p className="text-xs text-muted-foreground">Service</p>
            <p className="text-sm font-medium">{job.title}</p>
            <p className="text-xs text-muted-foreground mt-2">Estimated Earning</p>
            <p className="text-xl font-bold">₹{job.price}</p>
            <button onClick={async () => { try { await startJob(job.id); toast(`Navigation started.`); window.location.reload(); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Failed"); } }}
              className="w-full mt-4 py-3 bg-primary text-primary-foreground rounded-lg font-semibold flex items-center justify-center gap-2">
              <Navigation className="w-4 h-4" /> Start Navigation
            </button>
            <button onClick={async () => { try { await rejectJob(job.id); toast("Job cancelled"); navigate("/partner/my-jobs"); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Failed"); } }}
              className="w-full mt-2 py-2 border border-border rounded-lg text-sm text-muted-foreground">
              Cancel Job
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OngoingView({ job }: { job: any }) {
  const navigate = useNavigate();
  const { position } = useLocationTracker({ enabled: true, sendToApi: true });

  return (
    <div className="space-y-4">
      <Card className="bg-accent/40 border-primary/30">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-primary" />
          <div>
            <p className="font-semibold">You have reached the customer location</p>
            <p className="text-xs text-muted-foreground">Share the OTP below with the customer to verify yourself.</p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card>
          <p className="font-medium text-sm mb-2">Customer Location</p>
          <p className="text-sm text-muted-foreground mb-3">{job.address}</p>
          <JobMap
            partnerLat={position?.latitude}
            partnerLng={position?.longitude}
            customerLat={job.customerLat}
            customerLng={job.customerLng}
          />
          <div className="mt-3 p-3 bg-accent/40 rounded-lg">
            <p className="text-sm font-semibold text-primary">You have arrived</p>
            <p className="text-xs text-muted-foreground">Ready to start service</p>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold flex items-center gap-2 mb-1"><ShieldCheck className="w-4 h-4 text-primary" />Share OTP with Customer</h3>
          <p className="text-xs text-muted-foreground mb-3">Tell this 4-digit OTP to the customer.</p>
          <div className="flex gap-2 justify-center my-4">
            {(job.otp ?? "----").split("").map((d: string, i: number) => (
              <div key={i} className="w-12 h-14 flex items-center justify-center text-2xl font-bold border-2 border-primary/40 rounded-lg bg-accent/30 text-primary">{d}</div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-semibold mb-1">How it works?</p>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Share the 4-digit OTP shown above with the customer.</li>
              <li>Customer enters the OTP in their app to verify you.</li>
              <li>Once confirmed, tap below to start the job.</li>
            </ol>
          </div>
          <button onClick={async () => { try { await startJob(job.id); toast.success("Customer verified! Job started."); window.location.reload(); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Failed"); } }}
            className="w-full mt-4 py-3 bg-primary text-primary-foreground rounded-lg font-semibold">
            Customer Verified & Start Job
          </button>
          <button onClick={() => toast("Support contacted")} className="w-full mt-2 text-xs text-primary">
            Customer can't verify? Contact Support
          </button>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3 justify-end">
        <button onClick={() => toast("Sharing live location")} className="text-xs px-3 py-2 border border-border rounded-md flex items-center gap-1"><Share2 className="w-3 h-3" />Share Live Location</button>
        <button onClick={() => toast("Issue reported.")} className="text-xs px-3 py-2 border border-border rounded-md flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Report Issue</button>
        <button onClick={async () => { try { await rejectJob(job.id); toast("Job cancelled"); navigate("/partner/my-jobs"); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Failed"); } }}
          className="text-xs px-3 py-2 border border-rose-300 text-rose-700 rounded-md">Cancel Job</button>
      </div>
    </div>
  );
}

function ActiveView({ job }: { job: any }) {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      <Card className="bg-accent/40 border-primary/30">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-primary" />
            <div>
              <p className="font-semibold">Job In Progress</p>
              <p className="text-xs text-muted-foreground">Mark complete when work is finished.</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Time Elapsed</p>
            <p className="text-2xl font-bold font-mono">{mm}:{ss}</p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <Card>
          <h3 className="font-semibold mb-2">{job.title}</h3>
          <p className="text-sm text-muted-foreground">{job.description}</p>
          <div className="mt-4">
            <h4 className="font-medium text-sm mb-2">Checklist</h4>
            {job.about.map((a: string) => (
              <label key={a} className="flex items-center gap-2 py-1.5 text-sm cursor-pointer">
                <input type="checkbox" className="accent-primary" /> {a}
              </label>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold mb-2">Customer</h3>
            <p className="text-sm font-medium">{job.customer.name}</p>
            <p className="text-xs text-muted-foreground">{job.address}</p>
            <div className="flex gap-2 mt-3">
              <button onClick={() => toast(`Calling ${job.customer.phone}`)} className="flex-1 py-2 border border-border rounded-lg text-sm flex items-center justify-center gap-1"><Phone className="w-3 h-3" />Call</button>
              <button onClick={() => toast("Chat opened")} className="flex-1 py-2 border border-border rounded-lg text-sm flex items-center justify-center gap-1"><MessageSquare className="w-3 h-3" />Chat</button>
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold mb-2">Earning</h3>
            <p className="text-2xl font-bold text-primary">₹{job.price}</p>
            <button onClick={async () => { try { await completeJob(job.id); toast.success(`Job completed! ₹${job.price} added to your earnings.`); navigate("/partner/my-jobs"); } catch (e) { toast.error(e instanceof ApiError ? e.message : "Failed"); } }}
              className="w-full mt-4 py-3 bg-primary text-primary-foreground rounded-lg font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Complete Job
            </button>
            <button onClick={() => toast("Issue reported")} className="w-full mt-2 py-2 text-xs text-muted-foreground border border-border rounded-lg">Report Issue</button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CompletedView({ job }: { job: any }) {
  const label = job.status === "completed" ? "Completed" : job.status === "cancelled" ? "Cancelled" : "Rejected";
  const tone = job.status === "completed" ? "bg-accent text-primary" : "bg-rose-100 text-rose-700";
  return (
    <Card>
      <div className="flex items-center gap-3 mb-3">
        <span className={`text-xs px-2 py-0.5 rounded ${tone}`}>{label}</span>
        <p className="font-semibold">{job.title}</p>
      </div>
      <p className="text-sm text-muted-foreground">{job.address}</p>
      <p className="text-sm mt-3">Customer: {job.customer.name}</p>
      <p className="text-sm">Earning: ₹{job.price}</p>
      <div className="mt-4 flex gap-3">
        <Link to="/partner/my-jobs" className="text-sm px-4 py-2 border border-border rounded-lg flex items-center gap-1"><ArrowLeft className="w-3 h-3" />Back to My Jobs</Link>
        <Link to="/partner/job-requests" className="text-sm px-4 py-2 bg-primary text-primary-foreground rounded-lg flex items-center gap-1">Next Request <ArrowRight className="w-3 h-3" /></Link>
      </div>
    </Card>
  );
}

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { job, loading, refresh } = useJob(id!);
  const navigate = useNavigate();

  // AI: WebSocket for live updates on this job
  useWebSocket({
    rooms: job ? [`job:${job.id}`] : [],
    autoConnect: !!job,
    onMessage: (event: WsEvent) => {
      if (event.type === "job_accepted" || event.type === "job_completed") {
        refresh();
      }
    },
  });

  if (loading) {
    return <div className="text-center py-20 text-muted-foreground">Loading job…</div>;
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-3">Job not found.</p>
        <Link to="/partner/job-requests" className="text-primary text-sm font-medium">← Back to Job Requests</Link>
      </div>
    );
  }

  const Icon = iconMap[job.iconKey];

  const handleAccept = async () => {
    try {
      if (!job.otp) setJobOtp(job.id, generateOtp());
      await acceptJob(job.id);
      await refresh();
      toast.success("Request accepted! An OTP has been generated to share with the customer.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to accept");
    }
  };

  const handleReject = async () => {
    try {
      await rejectJob(job.id);
      toast("Job request rejected");
      navigate("/partner/job-requests");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to reject");
    }
  };

  return (
    <div>
      <PageHeader
        title={job.title}
        subtitle={`Request ID: #${job.id}`}
        action={
          <Link to="/partner/job-requests" className="text-xs px-3 py-2 border border-border rounded-md flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back
          </Link>
        }
      />

      {job.status === "new" && <NewView job={job} Icon={Icon} onAccept={handleAccept} onReject={handleReject} />}
      {job.status === "accepted" && <AcceptedView job={job} />}
      {job.status === "ongoing" && <OngoingView job={job} />}
      {job.status === "active" && <ActiveView job={job} />}
      {(job.status === "completed" || job.status === "cancelled" || job.status === "rejected") && (
        <CompletedView job={job} />
      )}
    </div>
  );
}
