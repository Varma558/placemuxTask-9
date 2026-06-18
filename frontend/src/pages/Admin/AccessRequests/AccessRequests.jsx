import { useState, useEffect } from "react";
import { Check, X, Building2, GraduationCap, Clock, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";
export default function AccessRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING"); // ALL | PENDING | APPROVED | REJECTED
  const [totalPages, setTotalPages] = useState(1);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAccessRequests({ status: statusFilter, limit: 50 });
      console.log("API response received:", data);
      
      let reqs = [];
      if (Array.isArray(data)) {
        reqs = data;
      } else if (data && data.requests && Array.isArray(data.requests)) {
        reqs = data.requests;
      }
      setRequests(reqs);
      
      if (data && data.totalPages) {
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to load access requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  console.log("State value before rendering requests:", requests);

  const handleApprove = async (id) => {
    if (!window.confirm("Approve this access request and generate credentials?")) return;
    try {
      const res = await adminApi.approveAccessRequest(id);
      if (res.emailStatus === "FAILED") {
        toast.warning("Approved, but failed to send credential email. Please use the resend option.", { autoClose: false });
      } else {
        toast.success("Approved! Credentials sent to the organization.", { autoClose: false });
      }
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Approval failed");
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      await adminApi.rejectAccessRequest(id, reason);
      toast.success("Request rejected");
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || "Rejection failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Organization Onboarding</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review and manage access requests from Companies and Colleges.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block px-3 py-2"
        >
          <option value="ALL">All Requests</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No requests found</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">No requests match the selected status.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col lg:flex-row justify-between gap-4">
                
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${req.type === "COMPANY" ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"}`}>
                    {req.type === "COMPANY" ? <Building2 size={24} /> : <GraduationCap size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{req.organizationName}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{req.representativeName}</span>
                      <span>•</span>
                      <a href={`mailto:${req.email}`} className="hover:text-emerald-500 transition-colors">{req.email}</a>
                      {req.phone && <><span>•</span><span>{req.phone}</span></>}
                    </div>
                    {req.website && (
                      <a href={req.website} target="_blank" rel="noreferrer" className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline mt-1 inline-block">
                        {req.website}
                      </a>
                    )}
                    {req.description && <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">{req.description}</p>}
                    
                    {req.status === "REJECTED" && req.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-xs rounded-lg border border-red-100 dark:border-red-800/30">
                        <span className="font-bold">Rejection Reason:</span> {req.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between min-w-[140px]">
                  <div className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 lg:mb-0 ${
                    req.status === "PENDING" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                    req.status === "APPROVED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {req.status}
                  </div>

                  {req.status === "PENDING" && (
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleApprove(req.id)} className="p-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-lg transition-colors" title="Approve">
                        <Check size={18} />
                      </button>
                      <button onClick={() => handleReject(req.id)} className="p-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors" title="Reject">
                        <X size={18} />
                      </button>
                    </div>
                  )}
                  {req.status !== "PENDING" && (
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={12} />
                      {new Date(req.reviewedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
