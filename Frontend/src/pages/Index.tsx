import { Link } from "react-router-dom";
import {
  Search, MapPin, User, Calendar, CheckCircle2, ShieldCheck,
  IndianRupee, Clock, Phone, Star, ChevronDown,
  Facebook, Instagram, Twitter, Linkedin, UserPlus,
} from "lucide-react";
import workerHero from "@/assets/worker-hero.png";
import logoUrl from "@/assets/QuickMate_Logo.png";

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

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background">
        <div className="w-full px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/welcome?mode=login" className="px-5 py-2 text-sm font-medium text-foreground hover:text-primary transition">Login</Link>
            <Link to="/welcome" className="px-5 py-2 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:opacity-90 transition">Sign Up Now</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div className="md:pl-8 lg:pl-16">
          <h1 className="text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight">
            Find Trusted<br />
            <span className="text-primary">Local Workers</span><br />
            in Minutes
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-md leading-relaxed">
            Plumbers, Electricians, Maids, Carpenters, Drivers & more — Verified professionals at your doorstep. Book instantly, pay securely.
          </p>
        </div>
        <div className="relative flex justify-center items-center">
          <img src={workerHero} alt="QuickMate verified worker" width={1024} height={1024} className="w-full max-w-md h-auto" />
        </div>
      </section>

      {/* Search */}
      <section className="max-w-screen-xl mx-auto px-6 lg:px-10 -mt-4">
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="grid md:grid-cols-[1fr_1fr_auto] gap-3">
            <div className="flex items-center gap-2 border border-border rounded-lg px-4 py-3">
              <Search className="w-5 h-5 text-muted-foreground" />
              <input placeholder="Find service (e.g. pipe repair)" className="bg-transparent outline-none w-full text-sm" />
            </div>
            <div className="flex items-center gap-2 border border-border rounded-lg px-4 py-3">
              <MapPin className="w-5 h-5 text-primary" />
              <input placeholder="Enter your location" className="bg-transparent outline-none w-full text-sm" />
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </div>
            <button className="px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition">Search</button>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold mr-2">Popular Services:</span>
            {["Electrician", "Plumber", "Maid", "AC Repair", "Painting"].map((s) => (
              <button key={s} className="px-4 py-1.5 text-sm rounded-full border border-border hover:border-primary hover:text-primary transition">{s}</button>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-20">
        <h2 className="text-3xl font-bold text-center">How QuickMate Works</h2>
        <p className="text-center text-muted-foreground mt-2">Get help in 4 simple steps</p>
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { icon: Search, n: 1, t: "Search Service", d: "Find the service you need" },
            { icon: User, n: 2, t: "Choose Worker", d: "Browse verified profiles and reviews" },
            { icon: Calendar, n: 3, t: "Book Instantly", d: "Book with one click and schedule" },
            { icon: CheckCircle2, n: 4, t: "Get Work Done", d: "Worker arrives and gets the job done", green: true },
          ].map(({ icon: Icon, n, t, d, green }) => (
            <div key={n} className="text-center">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${green ? "bg-primary" : "bg-muted"}`}>
                <Icon className={`w-10 h-10 ${green ? "text-primary-foreground" : "text-foreground"}`} />
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 font-semibold">
                <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">{n}</span>
                {t}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust badges */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-10 pb-16">
        <div className="bg-card border border-border rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, color: "text-primary", t: "Background Verified", d: "All workers checked" },
            { icon: IndianRupee, color: "text-blue-500", t: "Best Prices", d: "Affordable rates" },
            { icon: Clock, color: "text-orange-500", t: "Quick Response", d: "Within 30 minutes" },
            { icon: Phone, color: "text-purple-500", t: "24/7 Support", d: "Always available" },
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3">
              <b.icon className={`w-9 h-9 ${b.color}`} />
              <div>
                <div className="font-semibold text-sm">{b.t}</div>
                <div className="text-xs text-muted-foreground">{b.d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-screen-2xl mx-auto px-6 lg:px-10 pb-20">
        <div className="bg-accent rounded-2xl p-10 text-center">
          <h3 className="text-2xl font-bold">Ready to Get Started?</h3>
          <p className="text-muted-foreground mt-2">Join thousands of happy customers who trust QuickMate for all their daily jobs!</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/welcome" className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold flex items-center gap-2 hover:opacity-90 transition">
              <User className="w-4 h-4" /> Find a Worker
            </Link>
            <Link to="/welcome" className="px-6 py-3 rounded-lg bg-card border border-border font-semibold flex items-center gap-2 hover:border-primary transition">
              <UserPlus className="w-4 h-4" /> Register as Worker
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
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
                <a key={i} href="#" className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center hover:bg-primary transition">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          {[
            { h: "For Customers", links: ["Browse Jobs", "How It Works", "Safety & Support", "Help Center"] },
            { h: "For Workers", links: ["Find Jobs", "Worker Guidelines", "Register Now", "Safety Center"] },
            { h: "Company", links: ["About Us", "Careers", "Terms of Service", "Privacy Policy"] },
          ].map((col) => (
            <div key={col.h}>
              <h4 className="font-semibold mb-4">{col.h}</h4>
              <ul className="space-y-2 text-sm text-sidebar-foreground/70">
                {col.links.map((l) => <li key={l}><a href="#" className="hover:text-primary transition">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-sidebar-border">
          <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 py-5 text-right text-sm text-sidebar-foreground/60">
            © 2026 QuickMate. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
