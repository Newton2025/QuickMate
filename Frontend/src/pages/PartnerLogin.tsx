import { Link, useNavigate, Navigate } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight, Lock, Zap, Wallet, TrendingUp, ShieldCheck, Users, Headphones, Mail, Phone,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { sendOtp, verifyOtp, sendEmailOtp, verifyEmailOtp, ApiError } from "@/lib/api";
import { toE164 } from "@/lib/phone";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";

type LoginMethod = "phone" | "email";

export default function PartnerLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated, role } = useAuth();
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [step, setStep] = useState<"input" | "otp">("input");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && role === "partner") {
    return <Navigate to="/partner" replace />;
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (method === "phone") {
      if (phone.length !== 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
    } else {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Please enter a valid email address.");
        return;
      }
    }

    setLoading(true);
    try {
      if (method === "phone") {
        const res = await sendOtp(toE164(phone), "partner");
        toast.success(res.devMode ? "Dev OTP: use 123456" : "OTP sent successfully");
      } else {
        await sendEmailOtp(email, "partner");
        toast.success("OTP sent to your email");
      }
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    setLoading(true);
    try {
      const res = method === "phone"
        ? await verifyOtp(toE164(phone), otp, "partner")
        : await verifyEmailOtp(email, otp, "partner");
      login(res.token, res.user, "partner");
      toast.success("Welcome back!");
      navigate("/partner");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const switchMethod = (m: LoginMethod) => {
    if (step === "otp") return;
    setMethod(m);
    setError("");
    setOtp("");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="flex flex-col px-6 md:px-12 lg:px-16 py-10">
        <div className="flex items-center gap-2">
          <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
          <span className="font-bold text-2xl">
            <span className="text-foreground">Quick</span>
            <span className="text-primary">Mate</span>
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
          <h1 className="text-4xl font-bold tracking-tight">Welcome Back!</h1>
          <p className="text-muted-foreground mt-2">Login to your partner account</p>

          {/* ── Method Toggle ── */}
          <div className="mt-8 flex rounded-xl bg-accent/50 p-1 border border-border">
            <button
              type="button"
              onClick={() => switchMethod("phone")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                method === "phone"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Phone className="w-4 h-4" /> Mobile
            </button>
            <button
              type="button"
              onClick={() => switchMethod("email")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                method === "email"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Mail className="w-4 h-4" /> Email
            </button>
          </div>

          {step === "input" ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-5">
              {method === "phone" ? (
                <div>
                  <label className="text-sm font-semibold">Mobile Number</label>
                  <div className="mt-2 flex items-center gap-2 border border-border rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-primary/30">
                    <span className="flex items-center gap-1 text-sm font-medium pr-2 border-r border-border">
                      <span className="text-base">🇮🇳</span> +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter your registered mobile number"
                      className="bg-transparent outline-none w-full text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-sm font-semibold">Email Address</label>
                  <div className="mt-2 flex items-center gap-2 border border-border rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-primary/30">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your registered email address"
                      className="bg-transparent outline-none w-full text-sm"
                    />
                  </div>
                </div>
              )}

              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="w-3.5 h-3.5 text-primary" />
                {method === "phone"
                  ? "We will send you an OTP to verify your number"
                  : "We will send you an OTP to verify your email"}
              </p>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? "Sending…" : "Send OTP"} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-5">
              <div>
                <label className="text-sm font-semibold">Enter OTP</label>
                <p className="text-xs text-muted-foreground mt-1">
                  {method === "phone"
                    ? `Sent to +91 ${phone.replace(/(\d{5})(\d{5})/, "$1 $2")}`
                    : `Sent to ${email}`}
                </p>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="• • • • • •"
                  className="mt-3 w-full text-center tracking-[0.6em] text-xl font-semibold border border-border rounded-lg px-3 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? "Verifying…" : "Verify & Login"} <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => { setStep("input"); setOtp(""); }}
                className="w-full text-sm text-muted-foreground hover:text-foreground"
              >
                ← {method === "phone" ? "Change mobile number" : "Change email address"}
              </button>
            </form>
          )}

          <div className="my-8 flex items-center gap-3">
            <span className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">OR</span>
            <span className="flex-1 h-px bg-border" />
          </div>

          <p className="text-center text-sm text-muted-foreground">
            New to QuickMate?{" "}
            <Link to="/partner-signup" className="text-primary font-semibold hover:underline">
              Register as Partner
            </Link>
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
          <Headphones className="w-4 h-4 text-primary" />
          Need Help? <a href="#" className="text-primary font-semibold">Contact Support</a>
        </p>
      </div>

      <div className="hidden lg:flex relative p-12 flex-col justify-between overflow-hidden bg-background">
        <img src={bgImage} alt="Background" className="absolute inset-0 w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />

        <div className="relative z-10 mt-auto">
          <h2 className="text-4xl font-bold">
            Work. <span className="text-primary">Earn.</span> Grow.
          </h2>
          <p className="mt-3 text-muted-foreground max-w-md">
            Join thousands of service professionals using QuickMate to get more jobs and grow their business every day.
          </p>

          <div className="mt-10 space-y-6 max-w-md">
            {[
              { icon: Zap, title: "Get jobs instantly", desc: "Receive job requests near your location" },
              { icon: Wallet, title: "Earn more", desc: "Work on your own terms and increase earnings" },
              { icon: TrendingUp, title: "Grow your business", desc: "Build your profile, get more customers and grow" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-card border border-border shadow-sm flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-primary">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative grid grid-cols-2 gap-3">
          <div className="bg-card/80 backdrop-blur border border-border rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-primary flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Safe & Secure</p>
              <p className="text-xs text-muted-foreground">Your data is protected and encrypted</p>
            </div>
          </div>
          <div className="bg-card/80 backdrop-blur border border-border rounded-xl p-4 flex items-start gap-3">
            <Users className="w-6 h-6 text-primary flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Trusted by Partners</p>
              <p className="text-xs text-muted-foreground">Thousands of professionals trust QuickMate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
