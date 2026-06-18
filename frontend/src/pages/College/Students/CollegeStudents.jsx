import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collegeApi } from "../../../api/collegeApi";
import { toast } from "react-toastify";
import { Search, Filter, ShieldCheck, ShieldAlert, Shield, ChevronRight } from "lucide-react";

export default function CollegeStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [search, setSearch] = useState("");
  const [verifiedStatus, setVerifiedStatus] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [placementStatus, setPlacementStatus] = useState("");

  const fetchStudents = () => {
    setLoading(true);
    collegeApi.getStudents({ page, limit: 12, search, verifiedStatus, minScore, placementStatus })
      .then(res => {
        setStudents(res.data.students);
        setTotalPages(res.data.totalPages);
      })
      .catch(() => toast.error("Failed to load students"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [page, search, verifiedStatus, minScore, placementStatus]);

  const getVerificationBadge = (count) => {
    if (count === 3) return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-100 px-2 py-1 rounded text-xs font-bold"><ShieldCheck size={14}/> Fully Verified</span>;
    if (count > 0) return <span className="flex items-center gap-1 text-amber-600 bg-amber-100 px-2 py-1 rounded text-xs font-bold"><ShieldAlert size={14}/> Partially Verified</span>;
    return <span className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-1 rounded text-xs font-bold"><Shield size={14}/> Unverified</span>;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Student Management</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Review student profiles and manage verification workflows.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2 text-sm font-bold text-slate-900 dark:text-white">
          <Filter size={16} className="text-blue-500" /> Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <select 
            value={verifiedStatus}
            onChange={e => { setVerifiedStatus(e.target.value); setPage(1); }}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:border-blue-500 transition-colors text-slate-700 dark:text-slate-300"
          >
            <option value="">All Verification Statuses</option>
            <option value="FULLY_VERIFIED">Fully Verified</option>
            <option value="PARTIALLY_VERIFIED">Partially Verified</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>
          <select 
            value={minScore}
            onChange={e => { setMinScore(e.target.value); setPage(1); }}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:border-blue-500 transition-colors text-slate-700 dark:text-slate-300"
          >
            <option value="0">All Readiness Scores</option>
            <option value="50">Developing+ (50+)</option>
            <option value="70">Strong+ (70+)</option>
            <option value="85">Excellent (85+)</option>
          </select>
          <select 
            value={placementStatus}
            onChange={e => { setPlacementStatus(e.target.value); setPage(1); }}
            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:border-blue-500 transition-colors text-slate-700 dark:text-slate-300"
          >
            <option value="">All Placement Statuses</option>
            <option value="PLACED">Placed</option>
            <option value="UNPLACED">Unplaced</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Student</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Verification</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Readiness</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Placement</th>
                <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading && students.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500 font-medium animate-pulse">Loading students...</td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-500 font-medium">No students found matching your criteria.</td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {student.avatarUrl ? (
                          <img src={student.avatarUrl} alt={student.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                            {student.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{student.name}</p>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {getVerificationBadge(student.verificationCount)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{student.readinessScore}/100</span>
                    </td>
                    <td className="py-4 px-6">
                      {student.isPlaced ? (
                        <span className="text-emerald-600 bg-emerald-100 px-2 py-1 rounded text-xs font-bold">Placed</span>
                      ) : (
                        <span className="text-slate-500 bg-slate-100 px-2 py-1 rounded text-xs font-bold">Searching</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link 
                        to={`/college/students/${student.id}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        Review <ChevronRight size={16}/>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-sm font-bold bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Previous
            </button>
            <span className="text-sm font-bold text-slate-500 px-4">Page {page} of {totalPages}</span>
            <button 
              disabled={page === totalPages} 
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-sm font-bold bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
