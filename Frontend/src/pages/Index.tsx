import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Search, User, Calendar, CheckCircle2, ShieldCheck,
  IndianRupee, Clock, Phone, Star, UserPlus, ArrowRight,
  Zap, Wrench, Paintbrush, Wind, Hammer, Truck,
  Sparkles, Award, HeartHandshake, BadgeCheck, ChevronLeft, ChevronRight,
  Facebook, Instagram, Twitter, Linkedin, Quote,
} from "lucide-react";
import workerHero from "@/assets/worker-hero.png";
import logoUrl from "@/assets/QuickMate_Logo.png";

/* ─── Animated Counter Hook ───────────────────────────────────────────────── */
function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = performance.now();
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

/* ─── Scroll Fade-in Hook ─────────────────────────────────────────────────── */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

/* ─── Logo Component ──────────────────────────────────────────────────────── */
function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
      <span className="text-2xl font-bold">
        <span className="text-foreground">Quick</span>
        <span className="text-primary">Mate</span>
      </span>
    </div>
  );
}

/* ─── Stat Card Component ─────────────────────────────────────────────────── */
function StatCard({ target, suffix, label, delay }: { target: number; suffix: string; label: string; delay: string }) {
  const { count, ref } = useCountUp(target);
  return (
    <div ref={ref} className={`text-center animate-fade-in-up ${delay}`}>
      <div className="text-4xl md:text-5xl font-extrabold text-primary tabular-nums">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="mt-2 text-sm font-medium text-muted-foreground">{label}</div>
    </div>
  );
}

/* ─── Service Card Component ──────────────────────────────────────────────── */
function ServiceCard({ icon: Icon, title, desc, color, onClick }: { icon: React.ElementType; title: string; desc: string; color: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className="group relative bg-card border border-border rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-5 rounded-full -translate-y-8 translate-x-8 group-hover:scale-150 transition-transform duration-500`} />
      <div className={`w-14 h-14 rounded-xl ${color} bg-opacity-10 flex items-center justify-center mb-4`}
        style={{ backgroundColor: `color-mix(in srgb, currentColor 8%, transparent)` }}>
        <Icon className={`w-7 h-7 ${color}`} />
      </div>
      <h3 className="font-semibold text-lg mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
      <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        Book Now <ArrowRight className="w-4 h-4" />
      </div>
    </div>
  );
}

/* ─── Testimonial Data ────────────────────────────────────────────────────── */
const testimonials = [
  { name: "Priya Sharma", role: "Homeowner, Delhi", rating: 5, text: "QuickMate sent an electrician within 20 minutes! The worker was professional, polite, and fixed my wiring issue in no time. Will definitely use again.", avatar: "PS" },
  { name: "Rahul Verma", role: "Shop Owner, Mumbai", rating: 5, text: "I've been using QuickMate for my shop maintenance. The plumbers and carpenters are skilled and reliable. Best service platform I've found.", avatar: "RV" },
  { name: "Anita Desai", role: "Working Professional, Bangalore", rating: 5, text: "As a busy professional, QuickMate is a lifesaver. Booked a cleaning service for my apartment — the maid was thorough and trustworthy.", avatar: "AD" },
  { name: "Vikram Singh", role: "Homeowner, Jaipur", rating: 4, text: "Got my AC serviced through QuickMate. The technician was knowledgeable and honest about what needed fixing. Fair pricing too!", avatar: "VS" },
  { name: "Meera Patel", role: "Interior Designer, Ahmedabad", rating: 5, text: "I recommend QuickMate to all my clients for painting and carpentry work. The workers are skilled craftsmen who take pride in their work.", avatar: "MP" },
];

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Main Landing Page                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function Index() {
  const navigate = useNavigate();
  const heroReveal = useScrollReveal();
  const servicesReveal = useScrollReveal();
  const whyReveal = useScrollReveal();
  const ctaReveal = useScrollReveal();

  /* Testimonial Carousel State */
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const nextSlide = useCallback(() => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(nextSlide, 5000);
    return () => clearInterval(timerRef.current);
  }, [nextSlide]);

  return (
    <div className="min-h-screen bg-background overflow-hidden">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg">
        <div className="w-full px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/welcome?mode=login" className="px-5 py-2 text-sm font-medium text-foreground hover:text-primary transition">Login</Link>
            <Link to="/welcome" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition shadow-sm">Sign Up Now</Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ───────────────────────────────────────────────────── */}
      <section ref={heroReveal.ref} className="relative max-w-screen-2xl mx-auto px-6 lg:px-10 py-20 lg:py-28 grid md:grid-cols-2 gap-12 items-center">
        {/* Decorative blobs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent rounded-full blur-3xl animate-pulse-soft animation-delay-2000" />

        <div className={`md:pl-8 lg:pl-16 relative z-10 ${heroReveal.isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Trusted by 10,000+ customers across India
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight">
            Find Trusted<br />
            <span className="text-primary">Local Workers</span><br />
            in Minutes
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-md leading-relaxed">
            Plumbers, Electricians, Maids, Carpenters, Drivers & more — Verified professionals at your doorstep. Book instantly, pay securely.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/welcome" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition shadow-lg shadow-primary/20">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/welcome" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-card border border-border font-semibold hover:border-primary hover:text-primary transition">
              Register as Worker
            </Link>
          </div>
          {/* Mini trust strip */}
          <div className="mt-8 flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-primary" /> Verified Workers</div>
            <div className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-500" /> 4.8/5 Rating</div>
            <div className="flex items-center gap-1"><Clock className="w-4 h-4 text-orange-500" /> 30 min Response</div>
          </div>
        </div>

        <div className={`relative flex justify-center items-center ${heroReveal.isVisible ? "animate-fade-in animation-delay-300" : "opacity-0"}`}>
          <div className="absolute w-80 h-80 bg-primary/10 rounded-full blur-2xl -z-10 animate-pulse-soft" />
          <img src={workerHero} alt="QuickMate verified worker" width={1024} height={1024} className="w-full max-w-lg h-auto animate-float drop-shadow-2xl" />
        </div>
      </section>

      {/* ── Stats Counter ──────────────────────────────────────────────────── */}
      <section className="relative border-y border-border bg-card">
        <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
          <StatCard target={10000} suffix="+" label="Happy Customers" delay="animation-delay-100" />
          <StatCard target={500} suffix="+" label="Verified Workers" delay="animation-delay-200" />
          <StatCard target={50} suffix="+" label="Services Available" delay="animation-delay-300" />
          <StatCard target={48} suffix="/5" label="Average Rating" delay="animation-delay-400" />
        </div>
      </section>

      {/* ── Featured Services Grid ─────────────────────────────────────────── */}
      <section ref={servicesReveal.ref} className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-20">
        <div className={`text-center max-w-2xl mx-auto mb-14 ${servicesReveal.isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <span className="inline-block px-4 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold uppercase tracking-wider mb-4">Our Services</span>
          <h2 className="text-3xl md:text-4xl font-bold">Services We Offer</h2>
          <p className="text-muted-foreground mt-3">From quick fixes to complete home makeovers — we've got every service covered with skilled professionals.</p>
        </div>
        <div className={`grid grid-cols-2 md:grid-cols-3 gap-5 ${servicesReveal.isVisible ? "animate-fade-in-up animation-delay-200" : "opacity-0"}`}>
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Zap} title="Electrical" desc="Wiring, repairs, installations & safety checks by certified electricians" color="text-amber-500" />
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Wrench} title="Plumbing" desc="Leak fixes, pipe fitting, bathroom installations & drain cleaning" color="text-blue-500" />
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Sparkles} title="Cleaning" desc="Deep cleaning, regular maintenance & move-in/move-out cleaning" color="text-teal-500" />
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Paintbrush} title="Painting" desc="Interior & exterior painting, texture finishes & waterproofing" color="text-rose-500" />
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Wind} title="AC & Appliance" desc="AC servicing, refrigerator, washing machine & appliance repair" color="text-cyan-500" />
          <ServiceCard onClick={() => navigate("/customer-login")} icon={Hammer} title="Carpentry" desc="Furniture repair, custom woodwork, door & window fitting" color="text-orange-500" />
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────────── */}
      <section className="bg-muted/50">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-20">
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold uppercase tracking-wider mb-4">How It Works</span>
            <h2 className="text-3xl md:text-4xl font-bold">Book in 4 Simple Steps</h2>
            <p className="text-muted-foreground mt-3">Getting help has never been easier</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Search, n: 1, t: "Search Service", d: "Tell us what you need — type or browse categories" },
              { icon: User, n: 2, t: "Choose Worker", d: "Browse verified profiles, ratings & reviews" },
              { icon: Calendar, n: 3, t: "Book Instantly", d: "Pick a time slot and confirm with one tap" },
              { icon: CheckCircle2, n: 4, t: "Get Work Done", d: "Worker arrives on time and completes the job", green: true },
            ].map(({ icon: Icon, n, t, d, green }) => (
              <div key={n} className="group text-center">
                <div className={`w-20 h-20 md:w-24 md:h-24 mx-auto rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${green ? "bg-primary shadow-lg shadow-primary/20" : "bg-card border border-border shadow-sm"}`}>
                  <Icon className={`w-8 h-8 md:w-10 md:h-10 ${green ? "text-primary-foreground" : "text-foreground"}`} />
                </div>
                <div className="mt-5 flex items-center justify-center gap-2 font-semibold">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">{n}</span>
                  {t}
                </div>
                <p className="text-sm text-muted-foreground mt-2 max-w-[200px] mx-auto">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Choose QuickMate ────────────────────────────────────────────── */}
      <section ref={whyReveal.ref} className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className={`${whyReveal.isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
            <span className="inline-block px-4 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold uppercase tracking-wider mb-4">Why QuickMate</span>
            <h2 className="text-3xl md:text-4xl font-bold leading-tight">
              The Smarter Way to<br />
              <span className="text-primary">Get Things Done</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed max-w-lg">
              We don't just connect you with workers — we ensure every interaction is safe, professional, and satisfying. Here's what sets us apart.
            </p>
          </div>
          <div className={`grid sm:grid-cols-2 gap-5 ${whyReveal.isVisible ? "animate-fade-in-up animation-delay-200" : "opacity-0"}`}>
            {[
              { icon: BadgeCheck, color: "text-primary", bg: "bg-primary/10", t: "Verified & Background Checked", d: "Every worker undergoes ID verification and background screening" },
              { icon: Zap, color: "text-amber-500", bg: "bg-amber-50", t: "Instant Booking", d: "Book a professional in under 60 seconds, no calls needed" },
              { icon: ShieldCheck, color: "text-blue-500", bg: "bg-blue-50", t: "Secure Payments", d: "Pay digitally with full transparency — no hidden charges" },
              { icon: HeartHandshake, color: "text-rose-500", bg: "bg-rose-50", t: "Satisfaction Guarantee", d: "Not happy? We'll send another worker or refund your money" },
            ].map((item, i) => (
              <div key={i} className="group bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-3`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                </div>
                <h3 className="font-semibold mb-1">{item.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials Carousel ──────────────────────────────────────────── */}
      <section className="bg-muted/50 py-20">
        <div className="max-w-screen-xl mx-auto px-6 lg:px-10">
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold uppercase tracking-wider mb-4">Testimonials</span>
            <h2 className="text-3xl md:text-4xl font-bold">What Our Customers Say</h2>
            <p className="text-muted-foreground mt-3">Real reviews from real people across India</p>
          </div>

          <div className="relative max-w-3xl mx-auto">
            {/* Cards */}
            <div className="overflow-hidden rounded-2xl">
              <div className="relative min-h-[260px]">
                {testimonials.map((t, i) => (
                  <div
                    key={i}
                    className={`absolute inset-0 bg-card border border-border rounded-2xl p-8 md:p-10 transition-all duration-500 ${
                      i === currentTestimonial
                        ? "opacity-100 translate-x-0 scale-100"
                        : i < currentTestimonial
                        ? "opacity-0 -translate-x-8 scale-95"
                        : "opacity-0 translate-x-8 scale-95"
                    }`}
                  >
                    <Quote className="w-10 h-10 text-primary/15 mb-4" />
                    <p className="text-lg leading-relaxed text-foreground/90 italic">"{t.text}"</p>
                    <div className="mt-6 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm">
                        {t.avatar}
                      </div>
                      <div>
                        <div className="font-semibold">{t.name}</div>
                        <div className="text-sm text-muted-foreground">{t.role}</div>
                      </div>
                      <div className="ml-auto flex gap-0.5">
                        {Array.from({ length: t.rating }).map((_, j) => (
                          <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Nav buttons */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => { prevSlide(); clearInterval(timerRef.current); }}
                className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center hover:border-primary hover:text-primary transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setCurrentTestimonial(i); clearInterval(timerRef.current); }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === currentTestimonial ? "bg-primary w-7" : "bg-border hover:bg-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => { nextSlide(); clearInterval(timerRef.current); }}
                className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center hover:border-primary hover:text-primary transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Badges ───────────────────────────────────────────────────── */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-16">
        <div className="bg-card border border-border rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, color: "text-primary", t: "Background Verified", d: "All workers checked" },
            { icon: IndianRupee, color: "text-blue-500", t: "Best Prices", d: "Affordable rates" },
            { icon: Clock, color: "text-orange-500", t: "Quick Response", d: "Within 30 minutes" },
            { icon: Phone, color: "text-purple-500", t: "24/7 Support", d: "Always available" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <b.icon className={`w-6 h-6 ${b.color}`} />
              </div>
              <div>
                <div className="font-semibold text-sm">{b.t}</div>
                <div className="text-xs text-muted-foreground">{b.d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Premium CTA Banner ─────────────────────────────────────────────── */}
      <section ref={ctaReveal.ref} className="max-w-screen-2xl mx-auto px-6 lg:px-10 pb-20">
        <div className={`relative rounded-3xl overflow-hidden ${ctaReveal.isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-emerald-700" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_60%)]" />

          <div className="relative z-10 px-8 py-16 md:py-20 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-white/90 text-sm font-medium mb-6 backdrop-blur-sm">
              <Award className="w-4 h-4" />
              Join India's Fastest Growing Service Platform
            </div>
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-2xl mx-auto">
              Ready to Experience<br />Hassle-Free Services?
            </h3>
            <p className="text-white/80 mt-4 text-lg max-w-xl mx-auto">
              Join thousands of happy customers who trust QuickMate for all their daily needs. Sign up today — it's free!
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/welcome" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-primary font-bold hover:bg-white/90 transition shadow-xl">
                <User className="w-5 h-5" /> Find a Worker
              </Link>
              <Link to="/welcome" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white/10 border border-white/20 text-white font-bold hover:bg-white/20 transition backdrop-blur-sm">
                <UserPlus className="w-5 h-5" /> Register as Worker
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="bg-sidebar text-sidebar-foreground">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-14 grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
              <span className="text-2xl font-bold">
                <span className="text-sidebar-foreground">Quick</span>
                <span className="text-primary">Mate</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-sidebar-foreground/70 leading-relaxed">
              Connecting you with trusted local workers for all your jobs. Fast, safe, and reliable service at your doorstep.
            </p>
            <div className="mt-4 flex gap-3">
              {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center hover:bg-primary hover:scale-110 transition-all duration-300">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          {[
            { h: "For Customers", links: ["Browse Services", "How It Works", "Safety & Support", "Help Center"] },
            { h: "For Workers", links: ["Find Jobs", "Worker Guidelines", "Register Now", "Safety Center"] },
            { h: "Company", links: ["About Us", "Careers", "Terms of Service", "Privacy Policy"] },
          ].map((col) => (
            <div key={col.h}>
              <h4 className="font-semibold mb-4">{col.h}</h4>
              <ul className="space-y-2.5 text-sm text-sidebar-foreground/70">
                {col.links.map((l) => <li key={l}><a href="#" className="hover:text-primary transition">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-sidebar-border">
          <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between text-sm text-sidebar-foreground/60 gap-2">
            <span>© 2026 QuickMate. All rights reserved.</span>
            <span>Made with ❤️ in India</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
