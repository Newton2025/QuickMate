import { useEffect, useState } from "react";
import { listAdminBookings, type AdminBooking } from "@/lib/admin-api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminBookings() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    listAdminBookings(statusFilter)
      .then(setBookings)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-slate-100 text-slate-700";
      case "accepted": return "bg-blue-50 text-blue-700";
      case "on_the_way": return "bg-indigo-50 text-indigo-700";
      case "in_progress": return "bg-amber-50 text-amber-700";
      case "completed": return "bg-emerald-50 text-emerald-700";
      case "cancelled": return "bg-rose-50 text-rose-700";
      default: return "bg-slate-50 text-slate-700";
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Bookings</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor all service requests across the platform.</p>
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-48 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="on_the_way">On the Way</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-6 py-4">ID & Date</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Partner</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{b.id.slice(0, 8)}...</div>
                      <div className="text-xs text-slate-500">
                        {new Date(b.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {b.category_name || "Unknown"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">{b.customer_name || "N/A"}</div>
                      <div className="text-xs text-slate-500">{b.customer_email || "N/A"}</div>
                    </td>
                    <td className="px-6 py-4">
                      {b.partner_name ? (
                        <>
                          <div className="text-slate-900">{b.partner_name}</div>
                          <div className="text-xs text-slate-500">{b.partner_email}</div>
                        </>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      ₹{b.amount}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${getStatusColor(b.status)}`}>
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
