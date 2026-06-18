import { useEffect, useState } from "react";
import { ShieldAlert, AlertCircle, ChevronLeft, ChevronRight, Video, FileText } from "lucide-react";
import { adminApi } from "../../../api/adminApi";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

export default function ProctoringQueue() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchQueue = () => {
    setLoading(true);
    adminApi.getProctoringQueue({ page, limit: 10 })
      .then(res => {
        setSessions(res.sessions);
        setTotalPages(res.totalPages);
      })
      .catch(() => toast.error("Failed to load proctoring queue"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQueue();
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="text-red-500" /> Proctoring Review Queue
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review flagged assessment sessions requiring manual moderation.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider font-bold text-slate-500">
              <tr>
                <th className="px-6 py-4">Session</th>
                <th className="px-6 py-4">Candidate</th>
                <th className="px-6 py-4">Assessment</th>
                <th className="px-6 py-4">Timeline / Violations</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {loading && sessions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">Loading queue...</td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center">
                        <ShieldAlert size={24} />
                      </div>
                      <p className="font-bold">Queue is empty</p>
                      <p className="text-xs">No flagged sessions currently require review.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sessions.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-slate-500 mb-1">#{s.id}</div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[10px] font-bold uppercase tracking-wider">
                        <AlertCircle size={12} /> {s.score?.integrityVerdict}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{s.user.name}</p>
                      <p className="text-xs text-slate-500">{s.user.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-slate-400" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{s.assessment.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-red-600 dark:text-red-400">{s._count?.proctoringEvents || 0} Flags</span>
                      </div>
                      {/* Timeline Preview */}
                      <div className="flex gap-1 overflow-hidden max-w-[200px]">
                        {s.proctoringEvents.map(evt => (
                          <div key={evt.id} title={evt.eventType} className="w-4 h-4 rounded-sm bg-red-500/20 border border-red-500 flex items-center justify-center">
                            <span className="text-[8px] text-red-600 dark:text-red-400">{evt.eventType[0]}</span>
                          </div>
                        ))}
                        {s._count?.proctoringEvents > 5 && <div className="text-xs text-slate-400 pl-1">...</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 ml-auto opacity-50 cursor-not-allowed" title="Detailed review UI pending future phase">
                        <Video size={14} /> Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <p className="text-xs text-slate-500 font-medium">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
