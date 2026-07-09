import { useEffect, useState } from "react";
import { getAdminStats, type PlatformStats } from "@/lib/admin-api";
import { Users, UserCog, ClipboardList, TrendingUp, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!stats) return null;

  const totalBookings = Object.values(stats.bookings).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time statistics and metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Revenue</p>
              <h3 className="text-2xl font-bold text-slate-900">₹{stats.totalRevenue.toLocaleString()}</h3>
            </div>
          </div>
        </div>

        {/* Partners Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <UserCog className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Partners</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.totalPartners}</h3>
            </div>
          </div>
          <div className="text-xs font-medium text-slate-500 mt-2">
            <span className="text-indigo-600">{stats.verifiedPartners}</span> Verified
          </div>
        </div>

        {/* Customers Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Customers</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.totalCustomers}</h3>
            </div>
          </div>
        </div>

        {/* Bookings Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Bookings</p>
              <h3 className="text-2xl font-bold text-slate-900">{totalBookings}</h3>
            </div>
          </div>
          <div className="text-xs font-medium text-slate-500 mt-2 flex gap-3">
            <span className="text-emerald-600">{stats.bookings["completed"] || 0} Completed</span>
            <span className="text-orange-600">{stats.bookings["in_progress"] || 0} Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
