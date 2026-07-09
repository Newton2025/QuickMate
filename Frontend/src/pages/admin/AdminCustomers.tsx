import { useEffect, useState } from "react";
import { listAdminCustomers, toggleAdminCustomerStatus, getAdminCustomerDetails, type AdminCustomer } from "@/lib/admin-api";
import { Search, Loader2, UserX, UserCheck, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadCustomers = () => {
    setLoading(true);
    listAdminCustomers(query)
      .then(setCustomers)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleToggleActive = async (id: string, current: number) => {
    try {
      await toggleAdminCustomerStatus(id, !current);
      toast.success(current ? "Customer blocked" : "Customer unblocked");
      loadCustomers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const loadDetails = async (id: string) => {
    setLoadingDetails(true);
    try {
      const data = await getAdminCustomerDetails(id);
      setDetails(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoadingDetails(false);
    }
  };

  const openDetails = (id: string) => {
    setSelectedCustomerId(id);
    loadDetails(id);
  };

  const closeDetails = () => {
    setSelectedCustomerId(null);
    setDetails(null);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Directory</h1>
          <p className="text-slate-500 text-sm mt-1">Manage platform customers.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{c.name || "Unnamed"}</div>
                      <div className="text-xs text-slate-500">ID: {c.id.slice(0, 8)}...</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">{c.email}</div>
                      <div className="text-xs text-slate-500">{c.phone || "No phone"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">{c.city || "Not set"}</div>
                    </td>
                    <td className="px-6 py-4">
                      {c.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700">
                          Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetails(c.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleToggleActive(c.id, c.is_active)}
                          className={`p-2 rounded-lg transition inline-flex ${
                            c.is_active
                              ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={c.is_active ? "Block" : "Unblock"}
                        >
                          {c.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Customer Details</h2>
              <button onClick={closeDetails} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {loadingDetails ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                </div>
              ) : details ? (
                <div className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">Profile Information</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-slate-500">Name:</span> {details.customer.name || "N/A"}</p>
                        <p><span className="text-slate-500">Email:</span> {details.customer.email}</p>
                        <p><span className="text-slate-500">Phone:</span> {details.customer.phone || "N/A"}</p>
                        <p><span className="text-slate-500">City:</span> {details.customer.city || "N/A"}</p>
                        <p><span className="text-slate-500">Status:</span> {details.customer.is_active ? "Active" : "Blocked"}</p>
                        <p><span className="text-slate-500">Joined:</span> {new Date(details.customer.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900 mb-4">Recent Bookings</h3>
                    {details.bookings && details.bookings.length > 0 ? (
                      <div className="space-y-3">
                        {details.bookings.map((booking: any) => (
                          <div key={booking.id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-sm">Booking #{booking.id.slice(0, 8)}</p>
                              <p className="text-xs text-slate-500">{new Date(booking.created_at).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block px-2 py-1 rounded text-xs font-semibold capitalize ${
                                booking.status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                                booking.status === 'cancelled' ? 'bg-rose-50 text-rose-700' :
                                'bg-blue-50 text-blue-700'
                              }`}>
                                {booking.status.replace('_', ' ')}
                              </span>
                              <p className="text-sm font-semibold mt-1">₹{booking.amount || 0}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl text-center">No recent bookings found.</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-center text-slate-500">Failed to load details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
