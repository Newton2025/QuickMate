import { useEffect, useState } from "react";
import { listAdminPartners, toggleAdminPartnerStatus, getAdminPartnerDetails, updateAdminDocumentStatus, type AdminPartner } from "@/lib/admin-api";
import { Search, Shield, ShieldAlert, Loader2, UserX, UserCheck, X, ExternalLink, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminPartners() {
  const [partners, setPartners] = useState<AdminPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const loadPartners = () => {
    setLoading(true);
    listAdminPartners(query)
      .then(setPartners)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(loadPartners, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleToggleVerify = async (id: string, current: number) => {
    try {
      await toggleAdminPartnerStatus(id, { is_verified: !current });
      toast.success(current ? "Partner unverified" : "Partner verified successfully");
      loadPartners();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleToggleActive = async (id: string, current: number) => {
    try {
      await toggleAdminPartnerStatus(id, { is_active: !current });
      toast.success(current ? "Partner blocked" : "Partner unblocked");
      loadPartners();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const loadDetails = async (id: string) => {
    setLoadingDetails(true);
    try {
      const data = await getAdminPartnerDetails(id);
      setDetails(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoadingDetails(false);
    }
  };

  const openDetails = (id: string) => {
    setSelectedPartnerId(id);
    loadDetails(id);
  };

  const closeDetails = () => {
    setSelectedPartnerId(null);
    setDetails(null);
  };

  const handleVerifyDocument = async (docId: string, status: string) => {
    if (!selectedPartnerId) return;
    try {
      await updateAdminDocumentStatus(selectedPartnerId, docId, status);
      toast.success(`Document marked as ${status}`);
      loadDetails(selectedPartnerId); // reload details
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partner Directory</h1>
          <p className="text-slate-500 text-sm mt-1">Manage platform service providers.</p>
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
                <th className="px-6 py-4">Partner</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Metrics</th>
                <th className="px-6 py-4">Verification</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No partners found.
                  </td>
                </tr>
              ) : (
                partners.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{p.name || "Unnamed"}</div>
                      <div className="text-xs text-slate-500">ID: {p.id.slice(0, 8)}...</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">{p.email}</div>
                      <div className="text-xs text-slate-500">{p.phone || "No phone"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">⭐ {p.rating.toFixed(1)}</div>
                      <div className="text-xs text-slate-500">{p.total_jobs} jobs completed</div>
                    </td>
                    <td className="px-6 py-4">
                      {p.is_verified ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700">
                          <Shield className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-700">
                          <ShieldAlert className="w-3.5 h-3.5" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700">
                          Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openDetails(p.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleToggleVerify(p.id, p.is_verified)}
                          className={`p-2 rounded-lg transition ${
                            p.is_verified
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={p.is_verified ? "Unverify" : "Verify"}
                        >
                          {p.is_verified ? <ShieldAlert className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleToggleActive(p.id, p.is_active)}
                          className={`p-2 rounded-lg transition ${
                            p.is_active
                              ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={p.is_active ? "Block" : "Unblock"}
                        >
                          {p.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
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

      {selectedPartnerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Partner Details</h2>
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
                        <p><span className="text-slate-500">Name:</span> {details.partner.name}</p>
                        <p><span className="text-slate-500">Email:</span> {details.partner.email}</p>
                        <p><span className="text-slate-500">Phone:</span> {details.partner.phone}</p>
                        <p><span className="text-slate-500">Category:</span> {details.partner.service_category}</p>
                        <p><span className="text-slate-500">City:</span> {details.partner.city}</p>
                        <p><span className="text-slate-500">Status:</span> {details.partner.is_verified ? "Verified" : "Pending"} / {details.partner.is_active ? "Active" : "Blocked"}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900 mb-4">Uploaded Documents</h3>
                    {details.documents && details.documents.length > 0 ? (
                      <div className="grid md:grid-cols-2 gap-4">
                        {details.documents.map((doc: any) => (
                          <div key={doc.id} className="border border-slate-200 rounded-xl p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="font-semibold text-sm capitalize">{doc.document_type.replace('_', ' ')}</p>
                                <p className={`text-xs mt-1 font-medium ${
                                  doc.verification_status === 'verified' ? 'text-emerald-600' :
                                  doc.verification_status === 'rejected' ? 'text-rose-600' : 'text-amber-600'
                                }`}>
                                  Status: {doc.verification_status}
                                </p>
                              </div>
                              <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition" title="View Full Document">
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                            {doc.file_url && doc.file_url.includes('image') ? (
                               <img src={doc.file_url} alt="Document Preview" className="w-full h-32 object-cover rounded-lg mb-3 bg-slate-50" />
                            ) : (
                               <div className="w-full h-32 rounded-lg mb-3 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">No preview available</div>
                            )}
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleVerifyDocument(doc.id, 'verified')}
                                disabled={doc.verification_status === 'verified'}
                                className="flex-1 py-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition disabled:opacity-50"
                              >
                                <CheckCircle className="w-3 h-3" /> Approve
                              </button>
                              <button 
                                onClick={() => handleVerifyDocument(doc.id, 'rejected')}
                                disabled={doc.verification_status === 'rejected'}
                                className="flex-1 py-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition disabled:opacity-50"
                              >
                                <XCircle className="w-3 h-3" /> Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl text-center">No documents uploaded yet.</p>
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
