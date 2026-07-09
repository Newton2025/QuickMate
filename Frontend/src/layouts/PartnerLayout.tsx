import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Briefcase, ClipboardList, Wallet, User, FileText,
  CalendarCheck, Star, LifeBuoy, Settings, Bell, MessageSquare, ChevronDown, Gift, MapPin, Menu, LogOut,
} from "lucide-react";
import logoUrl from "@/assets/QuickMate_Logo.png";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { updatePartnerAvailability, updatePartnerLocation, ApiError } from "@/lib/api";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown";

type NavItem = { to: string; label: string; icon: any; exact?: boolean };
const nav: NavItem[] = [
  { to: "/partner", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/partner/job-requests", label: "Job Requests", icon: Briefcase },
  { to: "/partner/my-jobs", label: "My Jobs", icon: ClipboardList },
  { to: "/partner/messages", label: "Messages", icon: MessageSquare },
  { to: "/partner/earnings", label: "Earnings", icon: Wallet },
  { to: "/partner/profile", label: "Profile", icon: User },
  { to: "/partner/documents", label: "Documents", icon: FileText },
  { to: "/partner/availability", label: "Availability", icon: CalendarCheck },
  { to: "/partner/reviews", label: "Reviews", icon: Star },
  { to: "/partner/support", label: "Support", icon: LifeBuoy },
  { to: "/partner/settings", label: "Settings", icon: Settings },
];

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
        <div className="flex items-center gap-2">
          <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
          <span className="font-bold text-[22px] tracking-tight">
            <span className="text-foreground">Quick</span>
            <span className="text-primary">Mate</span>
          </span>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 ${
                active ? "bg-primary/10 text-primary font-bold shadow-sm" : "text-muted-foreground font-semibold hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-primary" : "opacity-70"}`} />
              <span className="flex-1 text-[15px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <div className="bg-accent rounded-xl p-4 relative overflow-hidden">
          <Gift className="absolute right-2 bottom-2 w-12 h-12 text-primary/30" />
          <h4 className="font-semibold text-sm">Refer & Earn</h4>
          <p className="text-xs text-muted-foreground mt-1 mb-3">
            Refer partners and earn exciting rewards.
          </p>
          <button
            onClick={() => {
              toast.message("Referral feature coming soon!");
            }}
            className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md font-medium"
          >
            Refer Now
          </button>
        </div>
      </div>
    </div>
  );
}

// Shared reusable components exported for use in partner pages
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{title}</h1>
        {subtitle && <p className="text-[15px] text-muted-foreground mt-1 font-medium">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = "primary" }: {
  icon: any; label: string; value: string; sub?: string; tone?: "primary" | "amber" | "blue" | "violet";
}) {
  const tones = {
    primary: "bg-accent text-primary",
    amber: "bg-amber-100 text-amber-600",
    blue: "bg-blue-100 text-blue-600",
    violet: "bg-violet-100 text-violet-600",
  };
  return (
    <div className="bg-card rounded-xl p-4 border border-border flex items-center gap-3">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold">{value}</p>
        {sub && <p className="text-[11px] text-muted-foreground truncate">{sub}</p>}
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-card rounded-xl border border-border p-5 ${className}`}>{children}</div>;
}

function AvailabilityToggle() {
  const { user, updateUser } = useAuth();
  const isAvailable = user?.is_available ?? false;
  const label = isAvailable ? "Available for Jobs" : "Offline";
  const dotColor = isAvailable ? "bg-primary" : "bg-muted-foreground";

  const toggle = async (available: boolean) => {
    try {
      const updated = await updatePartnerAvailability(available);
      updateUser({ ...updated, role: "partner" });
      toast.success(available ? "You are now available" : "You are now offline");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to update availability");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="hidden sm:flex items-center gap-2 text-xs bg-accent text-primary px-3 py-1.5 rounded-full font-medium">
          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          {label}
          <ChevronDown className="w-3 h-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => toggle(true)}>Available</DropdownMenuItem>
        <DropdownMenuItem onClick={() => toggle(false)}>Offline</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationsBell() {
  const items: { t: string; d: string }[] = [];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative p-2 hover:bg-accent rounded-lg">
          <Bell className="w-5 h-5" />
          {items.length > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[9px] rounded-full flex items-center justify-center">{items.length}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <div className="p-3 border-b border-border font-semibold text-sm">Notifications</div>
        {items.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">No notifications yet.</div>
        )}
        {items.map((n, i) => (
          <div key={i} className="p-3 border-b border-border last:border-0 hover:bg-accent/40 cursor-pointer" onClick={() => toast(n.t)}>
            <p className="text-sm">{n.t}</p>
            <p className="text-xs text-muted-foreground">{n.d}</p>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function ChatButton() {
  const [open, setOpen] = useState(false);
  // Will be populated from API
  const chats: { n: string; l: string }[] = [];
  return (
    <>
      <button className="hidden sm:inline-flex p-2 hover:bg-accent rounded-lg" onClick={() => setOpen(true)}>
        <MessageSquare className="w-5 h-5" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-80 p-6">
          <SheetTitle>Messages</SheetTitle>
          <div className="mt-4 space-y-3">
            {chats.length === 0 && (
              <div className="text-center py-8">
                <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No messages yet.</p>
              </div>
            )}
            {chats.map((c) => (
              <div key={c.n} className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent/40" onClick={() => toast(`Opening chat with ${c.n}`)}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{c.n}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.l}</p>
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function PartnerLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastPushRef = useRef(0);

  // Continuous GPS tracking — push to backend every 30s
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const now = Date.now();
        if (now - lastPushRef.current > 30000) {
          lastPushRef.current = now;
          updatePartnerLocation(lat, lng).catch(() => {});
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const handleSignOut = () => {
    logout();
    navigate("/partner-login");
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-card border-r border-border sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              className="lg:hidden p-2 -ml-2 hover:bg-accent rounded-lg"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Welcome back,</p>
              <p className="font-semibold text-sm truncate">{user?.name || "Partner"} 👋</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <AvailabilityToggle />
            <NotificationsBell />
            <ChatButton />
            <div className="flex items-center gap-2 pl-2 sm:pl-3 sm:border-l border-border">
              <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
                <User className="w-5 h-5 text-muted-foreground/50" />
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 hover:bg-accent rounded-lg text-muted-foreground hover:text-destructive"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
