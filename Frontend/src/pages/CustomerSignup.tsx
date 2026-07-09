import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  MapPin, Check, ShieldCheck, User, Mail, Lock,
  CheckCircle2, IndianRupee, Sparkles, Phone, Gift,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { signup as apiSignup, updateCustomerProfile, ApiError } from "@/lib/api";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";

const STEPS = ["Create Account", "Your Details", "All Set"];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
      <span className="font-bold text-lg">
        <span className="text-foreground">Quick</span>
        <span className="text-primary">Mate</span>
      </span>
    </Link>
  );
}

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center justify-between mb-6">
      {STEPS.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const done = n < step;
        const active = n === step;
        return (
          <div key={label} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div className={`absolute top-4 right-1/2 w-full h-0.5 ${n <= step ? "bg-primary" : "bg-border"}`} />
            )}
            <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 ${done || active ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground"}`}>
              {done ? <Check className="w-4 h-4" /> : n}
            </div>
            <span className={`mt-1 text-[10px] text-center ${active || done ? "text-foreground font-medium" : "text-muted-foreground"}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function SidePanel() {
  return (
    <div className="hidden lg:flex flex-col justify-center relative p-10 rounded-2xl overflow-hidden bg-background">
      <img src={bgImage} alt="Background" className="absolute inset-0 w-full h-full object-cover opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-background/10" />
      <div className="relative z-10 mt-auto">
        <h2 className="text-3xl font-bold leading-tight">Everything home services,<br /><span className="text-primary">now made simple.</span></h2>
        <p className="text-sm text-muted-foreground mt-2">Book trusted professionals for your home needs in just a few clicks.</p>
        <div className="mt-6 space-y-4">
          {[
            { icon: ShieldCheck, t: "Verified Professionals", d: "Background verified and trusted experts." },
            { icon: Sparkles, t: "Quick & Reliable", d: "On-time service at your doorstep." },
            { icon: IndianRupee, t: "Secure Payments", d: "Safe and secure payment options." },
            { icon: Phone, t: "24/7 Support", d: "We're here to help, anytime." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-primary" /></div>
              <div><div className="font-semibold text-sm">{t}</div><div className="text-xs text-muted-foreground">{d}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full pl-10 pr-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

function Field({ icon: Icon, children }: { icon: any; children: React.ReactNode }) {
  return (<div className="relative"><Icon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />{children}</div>);
}

export default function CustomerSignup() {
  const { login } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState({ name: "", city: "", language: "English", hearFrom: "" });

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent/30 via-background to-background">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="w-full px-6 lg:px-10 py-3 flex items-center justify-between">
          <Logo />
          <div className="text-sm text-muted-foreground">Already have an account? <Link to="/customer-login" className="text-primary font-medium">Login</Link></div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
          <SidePanel />
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            <Stepper step={step} />
            {step === 1 && <StepSignup email={email} setEmail={setEmail} password={password} setPassword={setPassword} onSignup={() => setStep(2)} login={login} />}
            {step === 2 && <StepDetails profile={profile} setProfile={setProfile} onNext={() => setStep(3)} />}
            {step === 3 && <StepSuccess name={profile.name} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function StepSignup({ email, setEmail, password, setPassword, onSignup, login }: { email: string; setEmail: (v: string) => void; password: string; setPassword: (v: string) => void; onSignup: () => void; login: ReturnType<typeof useAuth>["login"] }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const strictEmailRegex = /^[^\s@]+@(gmail\.com|yahoo\.com|yahoo\.in|outlook\.com|hotmail\.com|live\.com|rediffmail\.com|icloud\.com)$/i;
  const valid = strictEmailRegex.test(email) && password.length >= 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setLoading(true); setError("");
    try {
      const res = await apiSignup(email, password, "customer");
      login(res.token, res.user, "customer");
      toast.success("Account created!");
      onSignup();
    } catch (err) { setError(err instanceof ApiError ? err.message : "Signup failed"); } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center"><User className="w-8 h-8 text-primary" /></div>
        <h1 className="mt-3 text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-muted-foreground">Enter your email and password to get started</p>
      </div>
      <div className="mt-6 space-y-4">
        <div><label className="text-sm font-medium">Email Address</label><Field icon={Mail}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your email address" /></Field></div>
        <div><label className="text-sm font-medium">Password</label><Field icon={Lock}><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} mt-1`} placeholder="Create a password (min 6 characters)" /></Field></div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="w-3.5 h-3.5 text-primary" />Your data is safe with us. We never share your information.</div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <button type="submit" disabled={!valid || loading} className="mt-5 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50">{loading ? "Creating Account…" : "Create Account"}</button>
      <p className="mt-4 text-[11px] text-center text-muted-foreground">By continuing, you agree to our <span className="text-primary">Terms of Service</span> and <span className="text-primary">Privacy Policy</span>.</p>
    </form>
  );
}

function StepDetails({ profile, setProfile, onNext }: { profile: { name: string; city: string; language: string; hearFrom: string }; setProfile: React.Dispatch<React.SetStateAction<{ name: string; city: string; language: string; hearFrom: string }>>; onNext: () => void }) {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const valid = profile.name.trim().length > 1 && profile.city.trim().length > 1;
  const update = (k: string, v: string) => setProfile((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!valid) return;
    setLoading(true);
    try {
      const saved = await updateCustomerProfile({ name: profile.name, city: profile.city });
      updateUser({ ...saved, role: "customer" });
      toast.success("Profile saved!"); onNext();
    } catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed to save profile"); } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="text-center"><h2 className="text-2xl font-bold">Tell us a bit about yourself</h2><p className="text-sm text-muted-foreground">This helps us personalize your experience.</p></div>
      <div className="mt-5 grid md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium">Full Name</label><Field icon={User}><input value={profile.name} onChange={(e) => update("name", e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your full name" /></Field></div>
        <div><label className="text-sm font-medium">City</label><Field icon={MapPin}><input value={profile.city} onChange={(e) => update("city", e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your city" /></Field></div>
        <div><label className="text-sm font-medium">Preferred Language</label><Field icon={Sparkles}><select value={profile.language} onChange={(e) => update("language", e.target.value)} className={`${inputCls} mt-1 appearance-none`}><option>English</option><option>Hindi</option><option>Bengali</option><option>Tamil</option><option>Telugu</option></select></Field></div>
        <div><label className="text-sm font-medium">How did you hear about QuickMate? <span className="text-muted-foreground">(Optional)</span></label><Field icon={Sparkles}><select value={profile.hearFrom} onChange={(e) => update("hearFrom", e.target.value)} className={`${inputCls} mt-1 appearance-none`}><option value="">Select an option</option><option>Friend or Family</option><option>Social Media</option><option>Google Search</option><option>Advertisement</option><option>Other</option></select></Field></div>
      </div>
      <label className="mt-5 flex items-start gap-2 text-xs text-muted-foreground"><input type="checkbox" defaultChecked className="mt-0.5 accent-primary" />I agree to receive updates about orders, offers & important notifications.</label>
      <button onClick={handleSave} disabled={!valid || loading} className="mt-5 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 disabled:opacity-50">{loading ? "Saving…" : "Complete Setup"}</button>
      <p className="mt-2 text-[11px] text-center text-muted-foreground">🔒 Your data is safe with us.</p>
    </div>
  );
}

function StepSuccess({ name }: { name: string }) {
  const navigate = useNavigate();
  return (
    <div>
      <div className="text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center"><CheckCircle2 className="w-12 h-12 text-primary" /></div>
        <h2 className="mt-4 text-2xl font-bold">Account created successfully!</h2>
        <p className="text-sm text-muted-foreground mt-1">Your account is all set{name ? `, ${name}` : ""} and you're ready to explore QuickMate.</p>
        <div className="mt-5 p-4 rounded-xl bg-accent/40 border border-border text-left flex items-start gap-3"><Gift className="w-8 h-8 text-primary shrink-0" /><div><div className="font-semibold text-sm">Welcome to QuickMate!</div><div className="text-xs text-muted-foreground">As a thank you, here's a special welcome offer for your first booking.</div></div></div>
        <button onClick={() => navigate("/customer")} className="mt-6 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90">Explore Services</button>
        <button onClick={() => navigate("/customer")} className="mt-2 w-full py-2 text-sm text-primary font-medium hover:underline">Go to Dashboard</button>
      </div>
    </div>
  );
}
