import { Link, useSearchParams } from "react-router-dom";
import { Search, Briefcase, CheckCircle2, MapPin, IndianRupee, Users, Clock, ArrowRight } from "lucide-react";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";

export default function Welcome() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "signup";
  const isLogin = mode === "login";

  return (
    <div className="min-h-screen relative overflow-hidden bg-background flex flex-col justify-center">
      {/* Full screen backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img src={bgImage} alt="" className="w-full h-full object-contain object-right" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-16">
        <div className="text-center flex flex-col items-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            {isLogin ? "Login to " : "Welcome to "}
            <span className="text-foreground">Quick</span>
            <span className="text-primary">Mate</span>
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {isLogin ? "Choose how you want to login." : "Everything Nearby. Instantly."}
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
          {/* Customer card */}
          <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                <Search className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Need Services</h2>
                <p className="text-muted-foreground text-sm mt-1">Everything at a doorstep in minutes.</p>
              </div>
            </div>
            <div className="mt-6 bg-accent/40 rounded-xl p-5 space-y-3">
              {[
                { icon: CheckCircle2, t: "Book trusted professionals" },
                { icon: MapPin, t: "Track in real-time" },
                { icon: IndianRupee, t: "Secure payments" },
              ].map(({ icon: Icon, t }) => (
                <div key={t} className="flex items-center gap-3 text-sm">
                  <Icon className="w-5 h-5 text-primary" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <Link
              to={isLogin ? "/customer-login" : "/customer-signup"}
              className="mt-6 block text-center py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90"
            >
              {isLogin ? "Login as Customer" : "Continue as Customer"}
            </Link>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex w-12 h-12 mx-auto rounded-full border border-border bg-card items-center justify-center">
            <ArrowRight className="w-5 h-5 text-primary" />
          </div>

          {/* Partner card */}
          <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Want Work</h2>
                <p className="text-muted-foreground text-sm mt-1">Accept local jobs and start earning.</p>
              </div>
            </div>
            <div className="mt-6 bg-accent/40 rounded-xl p-5 space-y-3">
              {[
                { icon: Users, t: "Earn by offering your skills" },
                { icon: Clock, t: "Get job requests instantly" },
                { icon: CheckCircle2, t: "Grow your business" },
              ].map(({ icon: Icon, t }) => (
                <div key={t} className="flex items-center gap-3 text-sm">
                  <Icon className="w-5 h-5 text-primary" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <Link
              to={isLogin ? "/partner-login" : "/partner-signup"}
              className="mt-6 block text-center py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90"
            >
              {isLogin ? "Login as Partner" : "Continue as Partner"}
            </Link>
          </div>
        </div>

        {/* Toggle between Login / Signup */}
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {isLogin ? (
            <>Don't have an account?{" "}<Link to="/welcome?mode=signup" className="text-primary font-semibold hover:underline">Sign Up</Link></>
          ) : (
            <>Already have an account?{" "}<Link to="/welcome?mode=login" className="text-primary font-semibold hover:underline">Login</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
