import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { sendOtp, verifyOtp, sendEmailOtp, verifyEmailOtp, updatePartnerProfile, getServiceCategories, ApiError } from "@/lib/api";
import { toE164 } from "@/lib/phone";
import {
  MapPin, ArrowLeft, Check, Send, ShieldCheck, Briefcase, IndianRupee, TrendingUp,
  User, Calendar, Mail, Lock, Phone, Zap, Wrench, Hammer, Wind, GraduationCap,
  ChefHat, Car, Bike, MoreHorizontal, CreditCard, Upload, Camera, FileText, Sparkles, Wallet,
} from "lucide-react";
import logoUrl from "@/assets/QuickMate_Logo.png";
import bgImage from "@/assets/login_signup_.png";
import heroImage from "@/assets/hero.png";

type LoginMethod = "phone" | "email";

const STEPS = ["Verify Mobile", "Basic Info", "Profession", "Verification", "Review"];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
      <span className="font-bold text-[22px] tracking-tight">
        <span className="text-foreground">Quick</span>
        <span className="text-primary">Mate</span>
      </span>
    </Link>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-between mb-4">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const active = n === step;
        return (
          <div key={label} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div className={`absolute top-3.5 right-1/2 w-full h-[2px] border-t-2 border-dashed ${n <= step ? "border-primary" : "border-border/60"}`} />
            )}
            <div
              className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                done || active
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border-[1.5px] border-border text-muted-foreground"
              }`}
            >
              {n}
            </div>
            <span className={`mt-1.5 text-[11px] font-medium text-center ${active || done ? "text-primary" : "text-muted-foreground"}`}>
              {label}
            </span>
          </div>
        );
      })}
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

export default function PartnerSignup() {
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [phone, setPhone] = useState("");
  const [emailAddr, setEmailAddr] = useState("");
  const [basic, setBasic] = useState({ name: "", gender: "male", dob: "", address: "", city: "", pincode: "", password: "", confirmPassword: "" });
  const [profession, setProfession] = useState({ picked: "", experience: "", radius: "5 KM", charges: "", langs: ["Hindi", "English"] as string[] });

  const next = () => setStep((s) => Math.min(5, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  return (
    <div className="min-h-screen flex w-full bg-background relative">
      {/* Full screen background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img src={bgImage} alt="" className="w-full h-full object-contain object-right opacity-95" />
      </div>

      {/* Desktop Login Link */}
      <div className="hidden lg:block fixed top-8 right-12 z-50 text-[15px] font-semibold text-foreground pointer-events-auto">
        Already have an account?{" "}
        <Link to="/welcome?mode=login" className="text-primary hover:underline ml-1">Login</Link>
      </div>

      {/* Left Side - Form */}
      <div className="w-full lg:w-[55%] flex flex-col relative z-10 bg-background/95 lg:bg-background/80 backdrop-blur-sm lg:backdrop-blur-md min-h-screen">
        <header className="px-6 lg:px-10 py-4 flex items-center justify-between w-full">
          <Logo />
          <div className="lg:hidden text-[14px] font-semibold text-foreground bg-background/50 backdrop-blur-sm px-4 py-2 rounded-full">
            Already have an account?{" "}
            <Link to="/welcome?mode=login" className="text-primary hover:underline ml-1">Login</Link>
          </div>
        </header>

        <div className="flex-1 w-full px-6 lg:px-10 pb-6 pt-2 flex flex-col items-center">
          <div className="w-full max-w-[580px]">
            <div className="bg-card border border-border/40 rounded-3xl p-6 lg:p-8 shadow-2xl relative z-20">
              <div className="mb-4">
                <h1 className="text-2xl lg:text-[1.7rem] font-extrabold tracking-tight text-foreground">Partner Signup</h1>
                <p className="text-muted-foreground mt-1 text-sm">Join as a trusted partner and start earning with QuickMate.</p>
              </div>

              {step > 1 && (
                <button onClick={back} className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground mb-3">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              )}

              <Stepper step={step} />

              <div className="mt-4 border-t border-border/40 pt-5">
                {step === 1 && <StepMobile method={method} setMethod={setMethod} phone={phone} setPhone={setPhone} emailAddr={emailAddr} setEmailAddr={setEmailAddr} onNext={next} login={login} />}
                {step === 2 && <StepBasic basic={basic} setBasic={setBasic} onNext={next} />}
                {step === 3 && <StepProfession profession={profession} setProfession={setProfession} onNext={next} />}
                {step === 4 && <StepVerification onNext={next} />}
                {step === 5 && <StepReview phone={phone} basic={basic} profession={profession} login={login} />}
              </div>
            </div>

            <p className="mt-4 text-[12px] text-center text-muted-foreground font-medium relative z-20">
              By continuing, you agree to our <span className="text-primary cursor-pointer hover:underline">Terms of Service</span> and <span className="text-primary cursor-pointer hover:underline">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="hidden lg:flex w-1/2 xl:w-[50%] fixed right-0 top-0 bottom-0 overflow-hidden flex-col items-center justify-center z-10 pointer-events-none">
        <div className="relative z-10 flex flex-col items-center justify-center h-full w-full max-w-md pt-12 pointer-events-auto">
          <img src={heroImage} alt="Hero" className="w-[340px] xl:w-[380px] object-contain drop-shadow-2xl relative z-10 translate-y-6" />
          <div className="bg-card/95 backdrop-blur-md rounded-3xl shadow-xl p-6 border border-border/50 relative z-20 w-full space-y-6 -mt-4">
            {[
              { icon: Zap, t: "Receive jobs instantly", d: "Get job requests from nearby customers." },
              { icon: Wallet, t: "Earn daily", d: "Work on your terms and earn more." },
              { icon: TrendingUp, t: "Grow your business", d: "Build your profile and get more clients." },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex gap-5">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex flex-col justify-center">
                  <div className="font-bold text-[15px]">{t}</div>
                  <div className="text-sm text-muted-foreground mt-0.5">{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StepMobile({
  method,
  setMethod,
  phone,
  setPhone,
  emailAddr,
  setEmailAddr,
  onNext,
  login,
}: {
  method: LoginMethod;
  setMethod: (m: LoginMethod) => void;
  phone: string;
  setPhone: (v: string) => void;
  emailAddr: string;
  setEmailAddr: (v: string) => void;
  onNext: () => void;
  login: ReturnType<typeof useAuth>["login"];
}) {
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (method === "phone") {
      if (phone.replace(/\D/g, "").length !== 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
    } else {
      if (!emailAddr || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddr)) {
        setError("Please enter a valid email address.");
        return;
      }
    }
    setLoading(true);
    setError("");
    try {
      if (method === "phone") {
        const res = await sendOtp(toE164(phone), "partner");
        toast.success(res.devMode ? "Dev OTP: use 123456" : "OTP sent successfully");
      } else {
        await sendEmailOtp(emailAddr, "partner");
        toast.success("OTP sent to your email");
      }
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = method === "phone"
        ? await verifyOtp(toE164(phone), otp, "partner")
        : await verifyEmailOtp(emailAddr, otp, "partner");
      login(res.token, res.user, "partner");
      toast.success(method === "phone" ? "Phone verified!" : "Email verified!");
      onNext();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-foreground">
        {method === "phone" ? "Verify your mobile number" : "Verify your email"}
      </h2>
      <p className="text-sm text-muted-foreground mt-0.5">
        {method === "phone"
          ? "We will send you a 6 digit OTP to verify your number."
          : "We will send you a 6 digit OTP to verify your email."}
      </p>

      {/* ── Method Toggle ── */}
      {!otpSent && (
        <div className="mt-3 flex rounded-xl bg-accent/50 p-1 border border-border">
          <button
            type="button"
            onClick={() => { setMethod("phone"); setError(""); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
              method === "phone"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Phone className="w-4 h-4" /> Mobile
          </button>
          <button
            type="button"
            onClick={() => { setMethod("email"); setError(""); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
              method === "email"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="w-4 h-4" /> Email
          </button>
        </div>
      )}

      {method === "phone" ? (
        <>
          <label className="block mt-4 text-sm font-bold text-foreground">Mobile Number</label>
          <div className="mt-1.5 flex shadow-sm rounded-lg">
            <div className="px-3 py-2.5 rounded-l-lg border border-border border-r-0 bg-accent/30 text-sm font-medium flex items-center gap-1.5">
              +91 <span className="text-[10px] text-muted-foreground">▼</span>
            </div>
            <input
              value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); setError(""); }}
              disabled={otpSent}
              className="w-full px-3 py-2.5 rounded-r-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition disabled:opacity-60"
              placeholder="Enter your mobile number"
              inputMode="numeric"
            />
          </div>
        </>
      ) : (
        <>
          <label className="block mt-4 text-sm font-bold text-foreground">Email Address</label>
          <div className="mt-1.5 flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary/30">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={emailAddr}
              onChange={(e) => { setEmailAddr(e.target.value); setError(""); }}
              disabled={otpSent}
              className="bg-transparent outline-none w-full text-sm disabled:opacity-60"
              placeholder="Enter your email address"
            />
          </div>
        </>
      )}
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}

      {!otpSent ? (
        <button onClick={handleSend} disabled={loading} className="mt-4 w-full py-3 rounded-lg bg-primary text-primary-foreground text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 transition shadow-md disabled:opacity-50">
          <Send className="w-4 h-4" /> {loading ? "Sending…" : "Send OTP"}
        </button>
      ) : (
        <>
          <label className="block mt-4 text-sm font-bold">Enter OTP</label>
          <p className="text-xs text-muted-foreground mt-0.5">
            {method === "phone"
              ? `Sent to +91 ${phone}`
              : `Sent to ${emailAddr}`}
          </p>
          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="mt-1.5 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-center tracking-[0.5em] font-semibold"
            placeholder="• • • • • •"
            inputMode="numeric"
          />
          <button onClick={handleVerify} disabled={loading} className="mt-4 w-full py-3 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-50">
            {loading ? "Verifying…" : "Verify & Continue"}
          </button>
        </>
      )}

      <div className="mt-4 flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
        <ShieldCheck className="w-5 h-5 text-primary mt-0.5" />
        <div>
          <div className="text-sm font-bold text-foreground">
            {method === "phone" ? "Your number is safe with us" : "Your email is safe with us"}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">We never share your information with anyone.</div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-border/40 grid grid-cols-3 gap-3 text-center">
        {[
          { t: "100% Secure", d: "Your data is protected", icon: ShieldCheck },
          { t: "Verified Platform", d: "Only genuine partners", icon: Lock },
          { t: "Earn More", d: "Get more jobs & grow", icon: IndianRupee },
        ].map((x) => (
          <div key={x.t} className="flex flex-col items-center">
            <div className="w-7 h-7 rounded-full border border-primary/20 bg-card shadow-sm flex items-center justify-center text-primary mb-1.5">
              <x.icon className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] font-bold whitespace-nowrap text-foreground">{x.t}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{x.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepBasic({ basic, setBasic, onNext }: { basic: any; setBasic: (v: any) => void; onNext: () => void }) {
  const [error, setError] = useState("");
  const update = (k: string, v: string) => setBasic((p: any) => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!basic.name.trim()) { setError("Full name is required."); return; }
    if (!basic.dob) { setError("Date of birth is required."); return; }
    if (!basic.address.trim()) { setError("Address is required."); return; }
    if (!basic.city.trim()) { setError("City is required."); return; }
    if (!basic.pincode.trim()) { setError("Pincode is required."); return; }
    if (basic.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (basic.password !== basic.confirmPassword) { setError("Passwords do not match."); return; }
    setError("");
    onNext();
  };

  return (
    <div>
      <h2 className="text-lg font-bold">Tell us about yourself</h2>
      <p className="text-xs text-muted-foreground">Please provide your basic information.</p>

      <div className="mt-3 grid md:grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs font-medium">Full Name *</label>
          <Field icon={User}>
            <input value={basic.name} onChange={(e) => update("name", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter your full name" />
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Gender *</label>
          <div className="mt-0.5 grid grid-cols-3 gap-1.5">
            {["male", "female", "other"].map((g) => (
              <button
                key={g}
                onClick={() => update("gender", g)}
                className={`py-2 rounded-lg border text-xs capitalize ${
                  basic.gender === g ? "border-primary bg-primary/10 text-primary font-medium" : "border-border"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium">Date of Birth *</label>
          <Field icon={Calendar}>
            <input type="date" value={basic.dob} onChange={(e) => update("dob", e.target.value)} className={`${inputCls} mt-0.5`} />
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Current Address *</label>
          <Field icon={MapPin}>
            <input value={basic.address} onChange={(e) => update("address", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter your full address" />
          </Field>
        </div>

        <div>
          <label className="text-xs font-medium">Current City *</label>
          <Field icon={MapPin}>
            <input value={basic.city} onChange={(e) => update("city", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter your city" />
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Create Password *</label>
          <Field icon={Lock}>
            <input type="password" value={basic.password} onChange={(e) => update("password", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter password" />
          </Field>
        </div>

        <div>
          <label className="text-xs font-medium">Pincode *</label>
          <Field icon={Mail}>
            <input value={basic.pincode} onChange={(e) => update("pincode", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter pincode" />
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Confirm Password *</label>
          <Field icon={Lock}>
            <input type="password" value={basic.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Confirm password" />
          </Field>
        </div>
      </div>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <button onClick={handleSubmit} className="mt-4 w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
        Continue →
      </button>
      <p className="mt-2 text-[10px] text-center text-muted-foreground">
        🔒 Your information is safe with us and will never be shared.
      </p>
    </div>
  );
}

function StepProfession({ profession, setProfession, onNext }: { profession: any; setProfession: (v: any) => void; onNext: () => void }) {
  const professions = [
    { i: Zap, t: "Electrician" },
    { i: Wrench, t: "Plumber" },
    { i: Hammer, t: "Carpenter" },
    { i: Wind, t: "AC Technician" },
    { i: GraduationCap, t: "Tutor" },
    { i: Sparkles, t: "Maid" },
    { i: ChefHat, t: "Cook" },
    { i: Car, t: "Driver" },
    { i: Bike, t: "Delivery Partner" },
    { i: MoreHorizontal, t: "Other" },
  ];

  const [error, setError] = useState("");
  const update = (k: string, v: any) => setProfession((p: any) => ({ ...p, [k]: v }));

  const toggleLang = (l: string) =>
    update("langs", profession.langs.includes(l) ? profession.langs.filter((x: string) => x !== l) : [...profession.langs, l]);

  const handleSubmit = () => {
    if (!profession.picked) { setError("Please select a profession."); return; }
    if (!profession.experience) { setError("Please select your experience."); return; }
    if (!profession.charges.trim()) { setError("Please enter expected charges."); return; }
    setError("");
    onNext();
  };

  return (
    <div>
      <h2 className="text-lg font-bold">What is your profession?</h2>
      <p className="text-xs text-muted-foreground">Select your primary profession and tell us more about your work.</p>

      <label className="block mt-3 text-xs font-medium">Select Your Profession *</label>
      <div className="mt-1.5 grid grid-cols-5 gap-1.5">
        {professions.map(({ i: Icon, t }) => (
          <button
            key={t}
            onClick={() => update("picked", t)}
            className={`p-2 rounded-lg border flex flex-col items-center gap-0.5 text-[10px] ${
              profession.picked === t ? "border-primary bg-primary/10 text-primary font-semibold" : "border-border bg-card"
            }`}
          >
            <Icon className="w-4 h-4" />
            {t}
          </button>
        ))}
      </div>

      <div className="mt-3 grid md:grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs font-medium">Years of Experience *</label>
          <Field icon={Briefcase}>
            <select value={profession.experience} onChange={(e) => update("experience", e.target.value)} className={`${inputCls} mt-0.5 appearance-none`}>
              <option value="">Select experience</option>
              <option>0-1 years</option>
              <option>1-3 years</option>
              <option>3-5 years</option>
              <option>5+ years</option>
            </select>
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Service Radius *</label>
          <div className="mt-0.5 grid grid-cols-4 gap-1.5">
            {["3 KM", "5 KM", "10 KM", "15 KM"].map((r) => (
              <button
                key={r}
                onClick={() => update("radius", r)}
                className={`py-1.5 rounded-lg border text-[11px] ${
                  profession.radius === r ? "border-primary bg-primary/10 text-primary font-medium" : "border-border"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium">Expected Service Charges *</label>
          <Field icon={IndianRupee}>
            <input value={profession.charges} onChange={(e) => update("charges", e.target.value)} className={`${inputCls} mt-0.5`} placeholder="Enter expected charges" />
          </Field>
        </div>
        <div>
          <label className="text-xs font-medium">Languages Spoken *</label>
          <div className="mt-0.5 grid grid-cols-4 gap-1.5">
            {["Hindi", "English", "Bengali", "Others"].map((l) => (
              <button
                key={l}
                onClick={() => toggleLang(l)}
                className={`py-1.5 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${
                  profession.langs.includes(l) ? "border-primary bg-primary/10 text-primary font-medium" : "border-border"
                }`}
              >
                {profession.langs.includes(l) && <Check className="w-3 h-3" />} {l}
              </button>
            ))}
          </div>
          <p className="mt-0.5 text-[10px] text-muted-foreground text-center">Specify other language</p>
        </div>
      </div>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <button onClick={handleSubmit} className="mt-4 w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
        Continue →
      </button>
      <p className="mt-2 text-[10px] text-center text-muted-foreground">
        ✓ You can change this information later from your profile.
      </p>
    </div>
  );
}

function UploadBox({ icon: Icon, label, sub, hint }: any) {
  return (
    <div className="p-3 rounded-lg border border-border bg-card">
      <div className="flex items-start gap-2">
        <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1">
          <div className="text-xs font-semibold">{label}</div>
          <div className="text-[10px] text-muted-foreground leading-tight">{sub}</div>
        </div>
      </div>
      <button className="mt-2 w-full py-1.5 rounded-md border border-dashed border-primary/50 text-[11px] text-primary font-medium inline-flex items-center justify-center gap-1.5 hover:bg-primary/5">
        <Upload className="w-3 h-3" /> {hint}
      </button>
      <p className="mt-0.5 text-[9px] text-muted-foreground text-center">JPG, PNG or PDF (Max 5MB)</p>
    </div>
  );
}

function StepVerification({ onNext }: { onNext: () => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold">Verify Your Identity</h2>
      <p className="text-xs text-muted-foreground">To ensure safety and build trust, please verify your identity.</p>

      <div className="mt-3 grid md:grid-cols-2 gap-2.5">
        <UploadBox icon={CreditCard} label="Aadhaar Card (Front) *" sub="Upload front side" hint="Upload Front Side" />
        <UploadBox icon={CreditCard} label="Aadhaar Card (Back) *" sub="Upload back side" hint="Upload Back Side" />
        <UploadBox icon={FileText} label="PAN Card *" sub="Upload your PAN card" hint="Upload PAN Card" />
        <UploadBox icon={Camera} label="Live Selfie *" sub="Verify it's you" hint="Capture Selfie" />
      </div>

      <div className="mt-3 p-2.5 rounded-lg bg-accent/40 border border-border text-[11px] flex items-center gap-2">
        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
        Your documents are safe with us and will never be shared with anyone.
      </div>

      <button onClick={onNext} className="mt-4 w-full py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90">
        Continue →
      </button>
    </div>
  );
}

function StepReview({
  phone,
  basic,
  profession,
  login,
}: {
  phone: string;
  basic: any;
  profession: any;
  login: ReturnType<typeof useAuth>["login"];
}) {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const maskedPhone = phone ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : "—";

  const experienceYears = (() => {
    const map: Record<string, number> = {
      "0-1 years": 1,
      "1-3 years": 2,
      "3-5 years": 4,
      "5+ years": 6,
    };
    return map[profession.experience] || 0;
  })();

  const resolveCategoryId = (picked: string, categories: Awaited<ReturnType<typeof getServiceCategories>>) => {
    const map: Record<string, string> = {
      electrician: "electrical",
      plumber: "plumbing",
      carpenter: "carpentry",
      "ac technician": "ac repair",
      maid: "cleaning",
      cook: "cleaning",
    };
    const key = picked.toLowerCase();
    const hint = map[key] || key.split(" ")[0];
    return categories.find((c) => c.name.toLowerCase().includes(hint))?.id;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const categories = await getServiceCategories();
      const serviceCategoryId = resolveCategoryId(profession.picked, categories);

      const saved = await updatePartnerProfile({
        name: basic.name,
        gender: basic.gender,
        date_of_birth: basic.dob,
        address: basic.address,
        city: basic.city,
        pincode: basic.pincode,
        service_category: serviceCategoryId,
        skills: profession.picked ? [profession.picked] : [],
        languages: profession.langs,
        experience_years: experienceYears,
        service_radius: profession.radius,
        service_charges: profession.charges,
        bio: `${profession.picked} professional with ${profession.experience || "relevant"} experience. Service radius: ${profession.radius}. Charges: ₹${profession.charges || "—"}.`,
      });

      updateUser({ ...saved, role: "partner" });
      toast.success("Registration complete!");
      navigate("/partner");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg font-bold">Review Your Details</h2>
      <p className="text-xs text-muted-foreground">Please review your information before submitting.</p>

      <div className="mt-3 space-y-2">
        {[
          { t: "Mobile Verified", v: maskedPhone },
          { t: "Full Name", v: basic.name || "—" },
          { t: "Profession", v: profession.picked ? `${profession.picked} • ${profession.experience || "—"}` : "—" },
          { t: "Service Radius", v: profession.radius },
          { t: "Languages", v: profession.langs.length > 0 ? profession.langs.join(", ") : "—" },
          { t: "Documents", v: "Uploaded" },
        ].map((r) => (
          <div key={r.t} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card">
            <div className="text-xs text-muted-foreground">{r.t}</div>
            <div className="text-xs font-medium flex items-center gap-1.5">
              {r.v}
              <Check className="w-3.5 h-3.5 text-primary" />
            </div>
          </div>
        ))}
      </div>

      <label className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground">
        <input type="checkbox" className="mt-0.5 accent-primary" defaultChecked />
        I agree to the Partner Terms and confirm all information is correct.
      </label>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-4 w-full text-center py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Submitting…" : "Submit Registration ✓"}
      </button>
      <p className="mt-2 text-[10px] text-center text-muted-foreground">
        We'll review your application and notify you within 24 hours.
      </p>
    </div>
  );
}
