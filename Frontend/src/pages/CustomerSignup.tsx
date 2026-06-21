import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  MapPin, ArrowLeft, Check, Send, ShieldCheck, User, Mail, Phone, Gift,
  CheckCircle2, IndianRupee, Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { sendOtp, verifyOtp, sendEmailOtp, verifyEmailOtp, updateCustomerProfile, ApiError } from "@/lib/api";
import { toE164 } from "@/lib/phone";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";

type LoginMethod = "phone" | "email";

const STEPS = ["Phone Verified", "Your Details", "All Set"];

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
            <div
              className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 ${
                done || active ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground"
              }`}
            >
              {done ? <Check className="w-4 h-4" /> : n}
            </div>
            <span className={`mt-1 text-[10px] text-center ${active || done ? "text-foreground font-medium" : "text-muted-foreground"}`}>
              {label}
            </span>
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
        <h2 className="text-3xl font-bold leading-tight">
          Everything home services,
          <br />
          <span className="text-primary">now made simple.</span>
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          Book trusted professionals for your home needs in just a few clicks.
        </p>
        <div className="mt-6 space-y-4">
          {[
            { icon: ShieldCheck, t: "Verified Professionals", d: "Background verified and trusted experts." },
            { icon: Sparkles, t: "Quick & Reliable", d: "On-time service at your doorstep." },
            { icon: IndianRupee, t: "Secure Payments", d: "Safe and secure payment options." },
            { icon: Phone, t: "24/7 Support", d: "We're here to help, anytime." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm">{t}</div>
                <div className="text-xs text-muted-foreground">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full pl-10 pr-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

function Field({ icon: Icon, children }: { icon: any; children: React.ReactNode }) {
  return (
    <div className="relative">
      <Icon className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
      {children}
    </div>
  );
}

export default function CustomerSignup() {
  const { login } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    city: "",
    language: "English",
    hearFrom: "",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent/30 via-background to-background">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="w-full px-6 lg:px-10 py-3 flex items-center justify-between">
          <Logo />
          <div className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/welcome?mode=login" className="text-primary font-medium">Login</Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
          <SidePanel />
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm">
            {step > 1 && step < 4 && (
              <button
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}
            {step < 4 && <Stepper step={step === 1 ? 1 : step === 2 ? 2 : 3} />}

            {step === 1 && (
              <StepMobile
                method={method}
                setMethod={setMethod}
                mobile={mobile}
                setMobile={setMobile}
                email={email}
                setEmail={setEmail}
                onNext={() => setStep(2)}
              />
            )}
            {step === 2 && (
              <StepOtp
                method={method}
                mobile={mobile}
                email={email}
                onVerified={(isNewUser) => {
                  if (isNewUser) setStep(3);
                  else window.location.href = "/customer";
                }}
                login={login}
              />
            )}
            {step === 3 && (
              <StepDetails
                profile={profile}
                setProfile={setProfile}
                onNext={() => setStep(4)}
              />
            )}
            {step === 4 && <StepSuccess name={profile.name} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function StepMobile({
  method,
  setMethod,
  mobile,
  setMobile,
  email,
  setEmail,
  onNext,
}: {
  method: LoginMethod;
  setMethod: (m: LoginMethod) => void;
  mobile: string;
  setMobile: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  onNext: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const valid = method === "phone"
    ? mobile.replace(/\D/g, "").length === 10
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSend = async () => {
    if (!valid) return;
    setLoading(true);
    try {
      if (method === "phone") {
        const phone = toE164(mobile);
        const res = await sendOtp(phone, "customer");
        toast.success(res.devMode ? "Dev OTP: use 123456" : `OTP sent to ${res.phone}`);
      } else {
        await sendEmailOtp(email, "customer");
        toast.success(`OTP sent to ${email}`);
      }
      onNext();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <h1 className="mt-3 text-2xl font-bold">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          {method === "phone" ? "Enter your mobile number to get started" : "Enter your email to get started"}
        </p>
      </div>

      {/* ── Method Toggle ── */}
      <div className="mt-5 flex rounded-xl bg-accent/50 p-1 border border-border">
        <button
          type="button"
          onClick={() => setMethod("phone")}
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
          onClick={() => setMethod("email")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            method === "email"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Mail className="w-4 h-4" /> Email
        </button>
      </div>

      {method === "phone" ? (
        <>
          <label className="block mt-6 text-sm font-medium">Mobile Number</label>
          <div className="mt-1 flex gap-2">
            <div className="px-3 py-2.5 rounded-lg border border-border bg-background text-sm flex items-center">+91</div>
            <div className="flex-1">
              <Field icon={Phone}>
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 15))}
                  className={inputCls}
                  placeholder="Enter your mobile number"
                  inputMode="numeric"
                />
              </Field>
            </div>
          </div>
        </>
      ) : (
        <>
          <label className="block mt-6 text-sm font-medium">Email Address</label>
          <div className="mt-1">
            <Field icon={Mail}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                placeholder="Enter your email address"
              />
            </Field>
          </div>
        </>
      )}

      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
        {method === "phone"
          ? "We will send you a 6-digit OTP to verify your number."
          : "We will send you a 6-digit OTP to verify your email."}
      </div>

      <button
        onClick={handleSend}
        disabled={!valid || loading}
        className="mt-6 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
      >
        <Send className="w-4 h-4" /> {loading ? "Sending…" : "Send OTP"}
      </button>

      <p className="mt-5 text-[11px] text-center text-muted-foreground">
        By continuing, you agree to our <span className="text-primary">Terms of Service</span> and{" "}
        <span className="text-primary">Privacy Policy</span>.
      </p>
    </div>
  );
}

function StepOtp({
  method,
  mobile,
  email,
  onVerified,
  login,
}: {
  method: LoginMethod;
  mobile: string;
  email: string;
  onVerified: (isNewUser: boolean) => void;
  login: ReturnType<typeof useAuth>["login"];
}) {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [seconds, setSeconds] = useState(28);
  const [loading, setLoading] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleChange = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 1);
    const next = [...otp];
    next[i] = d;
    setOtp(next);
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  const filled = otp.every((d) => d !== "");

  const handleVerify = async () => {
    if (!filled) return;
    setLoading(true);
    try {
      const otpStr = otp.join("");
      const res = method === "phone"
        ? await verifyOtp(toE164(mobile), otpStr, "customer")
        : await verifyEmailOtp(email, otpStr, "customer");
      login(res.token, res.user, "customer");
      toast.success("Verified!");
      onVerified(res.isNewUser);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      if (method === "phone") {
        const phone = toE164(mobile);
        await sendOtp(phone, "customer");
      } else {
        await sendEmailOtp(email, "customer");
      }
      setSeconds(28);
      toast.success("OTP resent");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to resend OTP");
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <h1 className="mt-3 text-2xl font-bold">
          {method === "phone" ? "Verify your number" : "Verify your email"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">We have sent a 6-digit OTP to</p>
        <p className="text-primary font-semibold">
          {method === "phone" ? `+91 ${mobile || "98765 43210"}` : email}
        </p>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        {otp.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            inputMode="numeric"
            className="w-11 h-12 text-center text-lg font-semibold rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        ))}
      </div>

      <div className="mt-4 text-center text-xs text-muted-foreground">
        Didn't receive OTP?{" "}
        {seconds > 0 ? (
          <span>Resend OTP in <span className="text-primary font-semibold">00:{seconds.toString().padStart(2, "0")}</span></span>
        ) : (
          <button onClick={handleResend} className="text-primary font-semibold">
            Resend OTP
          </button>
        )}
      </div>

      <button
        onClick={handleVerify}
        disabled={!filled || loading}
        className="mt-6 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Verifying…" : "Verify & Continue"}
      </button>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Your data is safe with us. We never share your number with anyone.
      </div>
    </div>
  );
}

function StepDetails({
  profile,
  setProfile,
  onNext,
}: {
  profile: { name: string; email: string; city: string; language: string; hearFrom: string };
  setProfile: React.Dispatch<React.SetStateAction<{ name: string; email: string; city: string; language: string; hearFrom: string }>>;
  onNext: () => void;
}) {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const valid = profile.name.trim().length > 1 && profile.city.trim().length > 1;
  const update = (k: string, v: string) => setProfile((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!valid) return;
    setLoading(true);
    try {
      const saved = await updateCustomerProfile({
        name: profile.name,
        email: profile.email || undefined,
        city: profile.city,
      });
      updateUser({ ...saved, role: "customer" });
      toast.success("Profile saved!");
      onNext();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center">
        <h2 className="text-2xl font-bold">Tell us a bit about yourself</h2>
        <p className="text-sm text-muted-foreground">This helps us personalize your experience.</p>
      </div>

      <div className="mt-5 grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Full Name</label>
          <Field icon={User}>
            <input value={profile.name} onChange={(e) => update("name", e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your full name" />
          </Field>
        </div>
        <div>
          <label className="text-sm font-medium">Email Address <span className="text-muted-foreground">(Optional)</span></label>
          <Field icon={Mail}>
            <input value={profile.email} onChange={(e) => update("email", e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your email address" />
          </Field>
        </div>
        <div>
          <label className="text-sm font-medium">City</label>
          <Field icon={MapPin}>
            <input value={profile.city} onChange={(e) => update("city", e.target.value)} className={`${inputCls} mt-1`} placeholder="Enter your city" />
          </Field>
        </div>
        <div>
          <label className="text-sm font-medium">Preferred Language</label>
          <Field icon={Sparkles}>
            <select value={profile.language} onChange={(e) => update("language", e.target.value)} className={`${inputCls} mt-1 appearance-none`}>
              <option>English</option>
              <option>Hindi</option>
              <option>Bengali</option>
              <option>Tamil</option>
              <option>Telugu</option>
            </select>
          </Field>
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-medium">How did you hear about QuickMate? <span className="text-muted-foreground">(Optional)</span></label>
          <Field icon={Sparkles}>
            <select value={profile.hearFrom} onChange={(e) => update("hearFrom", e.target.value)} className={`${inputCls} mt-1 appearance-none`}>
              <option value="">Select an option</option>
              <option>Friend or Family</option>
              <option>Social Media</option>
              <option>Google Search</option>
              <option>Advertisement</option>
              <option>Other</option>
            </select>
          </Field>
        </div>
      </div>

      <label className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" defaultChecked className="mt-0.5 accent-primary" />
        I agree to receive updates about orders, offers & important notifications. You can change this anytime in settings.
      </label>

      <button
        onClick={handleSave}
        disabled={!valid || loading}
        className="mt-5 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Create Account"}
      </button>
      <p className="mt-2 text-[11px] text-center text-muted-foreground">
        🔒 Your data is safe with us. We never share your information with anyone.
      </p>
    </div>
  );
}

function StepSuccess({ name }: { name: string }) {
  const navigate = useNavigate();
  return (
    <div>
      <Stepper step={3} />
      <div className="text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-primary" />
        </div>
        <h2 className="mt-4 text-2xl font-bold">Account created successfully!</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your account is all set{name ? `, ${name}` : ""} and you're ready to explore QuickMate.
        </p>

        <div className="mt-5 p-4 rounded-xl bg-accent/40 border border-border text-left flex items-start gap-3">
          <Gift className="w-8 h-8 text-primary shrink-0" />
          <div>
            <div className="font-semibold text-sm">Welcome to QuickMate!</div>
            <div className="text-xs text-muted-foreground">
              As a thank you, here's a special welcome offer for your first booking.
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate("/customer")}
          className="mt-6 w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90"
        >
          Explore Services
        </button>
        <button
          onClick={() => navigate("/customer")}
          className="mt-2 w-full py-2 text-sm text-primary font-medium hover:underline"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
