import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles, Wrench, Zap, Wind, Paintbrush, MoreHorizontal, ArrowRight, CalendarDays,
} from "lucide-react";
import { getServiceCategories, type ServiceCategory } from "@/lib/api";
import { useCustomerBookings } from "@/lib/customer-store";
import { useAuth } from "@/context/AuthContext";

import skylineBg from "@/assets/skyline_bg.png";
import emptyStateBg from "@/assets/empty_state_living_room.png";

const ICON_MAP: Record<string, { icon: typeof Sparkles; color: string; bg: string }> = {
  cleaning: { icon: Sparkles, color: "text-amber-500", bg: "bg-amber-50" },
  plumbing: { icon: Wrench, color: "text-blue-500", bg: "bg-blue-50" },
  electrical: { icon: Zap, color: "text-orange-500", bg: "bg-orange-50" },
  "ac repair": { icon: Wind, color: "text-indigo-600", bg: "bg-indigo-50" },
  carpentry: { icon: Wrench, color: "text-teal-600", bg: "bg-teal-50" },
  painting: { icon: Paintbrush, color: "text-rose-500", bg: "bg-rose-50" },
};

export default function CustomerHome() {
  const { user } = useAuth();
  const { bookings, loading: bookingsLoading } = useCustomerBookings();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const name = user?.name?.split(" ")[0] || "there";

  useEffect(() => {
    getServiceCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const activeBookings = bookings.filter(
    (b) => b.status === "upcoming" || b.status === "in_progress"
  );

  return (
    <div className="pb-10 w-full flex flex-col xl:flex-row gap-6">
      {/* Left Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header Section with Skyline Background */}
        <div className="relative pt-6 pb-12 -mt-4 mb-4 overflow-hidden rounded-3xl">
          <div className="absolute right-0 top-0 bottom-0 w-[60%] opacity-80 pointer-events-none" style={{ maskImage: 'linear-gradient(to right, transparent, black 40%)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 40%)' }}>
            <img src={skylineBg} alt="Skyline" className="w-full h-full object-cover object-left" />
          </div>
          <div className="relative z-10 px-2">
            <h1 className="text-[34px] font-bold tracking-tight text-foreground flex items-center gap-2">
              Hello, {name}! <span className="inline-block origin-bottom-right hover:animate-wave cursor-default">👋</span>
            </h1>
            <p className="text-[15px] font-medium text-foreground/70 mt-1">
              What service do you need today?
            </p>
          </div>
        </div>

        {/* Service Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 px-2">
          {categories.map((c) => {
            const meta = ICON_MAP[c.name.toLowerCase()] || {
              icon: MoreHorizontal,
              color: "text-primary",
              bg: "bg-primary/10",
            };
            const Icon = meta.icon;
            return (
              <Link
                key={c.id}
                to={`/customer/service/${c.id}`}
                className="group bg-white rounded-[24px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border/40 hover:border-primary/20 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-300 flex flex-col items-center justify-center text-center relative"
              >
                <div className={`w-[68px] h-[68px] rounded-full flex items-center justify-center mb-5 transition-transform duration-500 group-hover:scale-110 ${meta.bg}`}>
                  <Icon className={`w-[30px] h-[30px] ${meta.color}`} strokeWidth={2.5} />
                </div>
                <span className={`font-bold text-[15px] mb-4 ${meta.color}`}>{c.name}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${meta.bg} opacity-80 group-hover:opacity-100 transition-opacity`}>
                  <ArrowRight className={`w-4 h-4 ${meta.color}`} strokeWidth={3} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Active Bookings Strip */}
        {!bookingsLoading && activeBookings.length > 0 && (
          <div className="mt-8 px-2 space-y-3">
             <h2 className="text-xl font-bold mb-4">Active Bookings</h2>
             {activeBookings.map(b => (
               <div key={b.id} className="flex items-center justify-between bg-white rounded-2xl p-5 border border-border/50 shadow-sm">
                  <div>
                    <h3 className="font-bold">{b.service}</h3>
                    <p className="text-sm text-muted-foreground">{b.status === "in_progress" ? "Partner on the way" : "Finding a partner..."}</p>
                  </div>
                  <Link to={`/customer/track/${b.id}`} className="px-5 py-2.5 bg-primary text-white rounded-lg font-semibold text-sm">Track</Link>
               </div>
             ))}
          </div>
        )}

        {/* Empty State Banner */}
        {!bookingsLoading && activeBookings.length === 0 && (
          <div className="mt-8 mx-2 rounded-[32px] bg-white border border-border/40 shadow-[0_4px_20px_rgba(0,0,0,0.03)] relative overflow-hidden flex flex-col md:flex-row items-center min-h-[340px]">
            <div className="flex-1 flex flex-col items-center justify-center p-10 z-10 text-center w-full">
              <div className="relative mb-6">
                {/* Decorative sparkles */}
                <div className="absolute -left-6 -top-4 w-3 h-3 text-green-500 transform -rotate-12"><Sparkles size={12} fill="currentColor" /></div>
                <div className="absolute -right-8 top-2 w-2 h-2 text-indigo-400"><Sparkles size={8} fill="currentColor" /></div>
                <div className="absolute -bottom-2 -left-2 w-2 h-2 text-green-400"><Sparkles size={8} fill="currentColor" /></div>
                
                <div className="w-[72px] h-[72px] rounded-full bg-[#f0fdf4] flex items-center justify-center">
                  <CalendarDays className="w-9 h-9 text-[#16a34a]" strokeWidth={2} />
                  <div className="absolute bottom-2 right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#16a34a] flex items-center justify-center">
                      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                  </div>
                </div>
              </div>
              
              <h2 className="text-[22px] font-bold text-foreground">No bookings yet</h2>
              <p className="text-foreground/60 text-[15px] mt-2 mb-8">Choose a service above to book your first professional</p>
              
              <button className="px-6 py-3 bg-[#0d8c36] text-white font-semibold rounded-lg flex items-center gap-2 hover:bg-[#0a732b] transition-colors shadow-sm">
                Explore Services <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </button>
            </div>
            
            <div className="hidden lg:block absolute right-0 bottom-0 top-0 w-[45%] pointer-events-none opacity-95">
              <img 
                src={emptyStateBg} 
                alt="Living Room" 
                className="w-full h-full object-cover object-left-bottom mix-blend-multiply" 
                style={{ maskImage: 'linear-gradient(to right, transparent, black 20%)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 20%)' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
