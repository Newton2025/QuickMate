import { Link, useNavigate, Navigate } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight, Lock, CheckCircle2, MapPin, IndianRupee, ShieldCheck, Sparkles, Headphones, Mail,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { login as apiLogin, ApiError } from "@/lib/api";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";

export default function CustomerLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated, role } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && role === "customer") {
    return <Navigate to="/customer" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const strictEmailRegex = /^[^\s@]+@(gmail\.com|yahoo\.com|yahoo\.in|outlook\.com|hotmail\.com|live\.com|rediffmail\.com|icloud\.com)$/i;
    if (!email || !strictEmailRegex.test(email)) {
      setError("Please enter a valid email address (e.g., @gmail.com).");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiLogin(email, password, "customer");
      login(res.token, res.user, "customer");
      toast.success("Welcome back!");
      navigate("/customer");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="flex flex-col px-6 md:px-12 lg:px-16 py-10">
        <Link to="/" className="flex items-center gap-2">
          <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
          <span className="font-bold text-2xl">
            <span className="text-foreground">Quick</span>
            <span className="text-primary">Mate</span>
          </span>
        </Link>

        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
          <h1 className="text-4xl font-bold tracking-tight">Welcome Back!</h1>
          <p className="text-muted-foreground mt-2">Login to your customer account</p>

          <form onSubmit={handleLogin} className="mt-10 space-y-5">
            <div>
              <label className="text-sm font-semibold">Email Address</label>
              <div className="mt-2 flex items-center gap-2 border border-border rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-primary/30">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="bg-transparent outline-none w-full text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold">Password</label>
              <div className="mt-2 flex items-center gap-2 border border-border rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-primary/30">
                <Lock className="w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="bg-transparent outline-none w-full text-sm"
                />
              </div>
            </div>

            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Your data is safe and encrypted
            </p>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Logging in…" : "Login"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="my-8 flex items-center gap-3">
            <span className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">OR</span>
            <span className="flex-1 h-px bg-border" />
          </div>

          <p className="text-center text-sm text-muted-foreground">
            New to QuickMate?{" "}
            <Link to="/customer-signup" className="text-primary font-semibold hover:underline">
              Create Account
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
            Your Home. <span className="text-primary">Our Priority.</span>
          </h2>
          <p className="mt-3 text-muted-foreground max-w-md">
            Book trusted professionals for all your home needs. Fast, safe, and reliable service at your doorstep.
          </p>

          <div className="mt-10 space-y-6 max-w-md">
            {[
              { icon: CheckCircle2, title: "Verified Professionals", desc: "Background verified and trusted experts" },
              { icon: Sparkles, title: "Quick & Reliable", desc: "On-time service at your doorstep" },
              { icon: MapPin, title: "Real-time Tracking", desc: "Track your service partner live on the map" },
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
            <IndianRupee className="w-6 h-6 text-primary flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Secure Payments</p>
              <p className="text-xs text-muted-foreground">Safe payment options for all services</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
