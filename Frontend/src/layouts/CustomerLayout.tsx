import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import {
  Home, Calendar, MessageSquare, Heart, MapPin, CreditCard, LifeBuoy, Settings,
  Bell, Search, ChevronDown, Gift, Menu, LogOut, User,
} from "lucide-react";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown";
import { useAuth } from "@/context/AuthContext";
import { updateCustomerLocation } from "@/lib/api";
import LocationPickerModal from "@/components/LocationPickerModal";
import logoUrl from "@/assets/QuickMate_Logo.png";
import { Chatbot } from "@/components/Chatbot";

const nav = [
  { to: "/customer", label: "Home", icon: Home, exact: true },
  { to: "/customer/bookings", label: "My Bookings", icon: Calendar },
  { to: "/customer/messages", label: "Messages", icon: MessageSquare },
  { to: "/customer/support", label: "Help & Support", icon: LifeBuoy },
  { to: "/customer/settings", label: "Settings", icon: Settings },
];

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
        <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
        <div>
          <div className="font-bold text-[22px] tracking-tight leading-none">
            <span className="text-foreground">Quick</span>
            <span className="text-primary">Mate</span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Your Home. Our Priority.</div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`group flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-semibold transition-all duration-200 ${
                active
                  ? "bg-primary/10 text-primary font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <span
                className="flex h-5 w-5 items-center justify-center"
              >
                <Icon className={`w-5 h-5 ${active ? "text-primary" : "opacity-70"}`} />
              </span>
              <span className="flex-1 tracking-normal">{item.label}</span>

            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <div className="bg-accent rounded-xl p-4 relative overflow-hidden">
          <Gift className="absolute right-2 bottom-2 w-12 h-12 text-primary/30" />
          <h4 className="font-semibold text-sm">Refer & Earn</h4>
          <p className="text-xs text-muted-foreground mt-1 mb-3">
            Invite friends and earn exciting rewards!
          </p>
          <button
            onClick={() => {
              toast.message("Referral feature coming soon!");
            }}
            className="w-full py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
          >
            Invite Now
          </button>
        </div>
      </div>
    </div>
  );
}

function NotificationsBell() {
  const items: { t: string; d: string }[] = [];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center">
          <Bell className="w-4 h-4" />
          {items.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[9px] flex items-center justify-center">
              {items.length}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="p-3 border-b border-border font-semibold text-sm">Notifications</div>
        <div className="max-h-72 overflow-y-auto">
          {items.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">No notifications yet.</div>
          )}
          {items.map((n, i) => (
            <div key={i} className="p-3 border-b border-border last:border-0 hover:bg-accent/40 cursor-pointer">
              <div className="text-sm font-medium">{n.t}</div>
              <div className="text-xs text-muted-foreground">{n.d}</div>
            </div>
          ))}
        </div>
        <button
          onClick={() => toast.success("All notifications marked as read")}
          className="w-full p-2 text-xs text-primary font-medium border-t border-border"
        >
          Mark all as read
        </button>
      </PopoverContent>
    </Popover>
  );
}

function ProfileMenu({ name }: { name: string }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const initial = (name || "U").charAt(0).toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-accent/50">
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
            {initial}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-sm font-semibold leading-none">{name || "Customer"}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Customer</div>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigate("/customer/settings")}>
          <User className="w-4 h-4 mr-2" /> Profile & Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/customer/support")}>
          <LifeBuoy className="w-4 h-4 mr-2" /> Help & Support
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            logout();
            toast.success("Logged out");
            navigate("/");
          }}
        >
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CustomerLayout() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const { user, location, setLocation } = useAuth();
  const name = user?.name || "Customer";
  const lastPushRef = useRef(0);

  // Continuous GPS tracking — push to backend every 30s
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;

        // Set global location if not already set
        if (!location) {
          setLocation({ lat, lng, address: "Current Location" });
        }

        // Push to backend at most every 30 seconds
        const now = Date.now();
        if (now - lastPushRef.current > 30000) {
          lastPushRef.current = now;
          updateCustomerLocation(lat, lng).catch(() => {});
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [location, setLocation]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-card border-r border-border z-30">
        <SidebarBody />
      </aside>

      {/* Mobile sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="w-72">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarBody onNavigate={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:ml-64">
        <header className="sticky top-0 z-20 h-16 bg-card/95 backdrop-blur border-b border-border flex items-center gap-3 px-4 md:px-6">
          <button
            onClick={() => setSheetOpen(true)}
            className="lg:hidden w-9 h-9 rounded-full border border-border flex items-center justify-center"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setLocationModalOpen(true)}
            className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm hover:bg-accent transition"
          >
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <span className="max-w-[150px] truncate">{location?.address || user?.city || "Set location"}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          </button>

          <div className="flex-1 max-w-xl relative">
            {/* Search bar removed per request */}
          </div>

          <NotificationsBell />
          <ProfileMenu name={name} />
        </header>

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      
      <LocationPickerModal open={locationModalOpen} onOpenChange={setLocationModalOpen} />
      
      <Chatbot />
    </div>
  );
}
