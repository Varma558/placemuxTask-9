import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { companyApi } from "../../../api/companyApi";
import { toast } from "react-toastify";
import { Search, MapPin, GraduationCap, Award, CheckCircle, ChevronRight, Filter, Target, BrainCircuit, X, ShieldCheck, ShieldAlert, Users } from "lucide-react";

export default function CandidateDiscovery() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [search, setSearch] = useState("");
  const [skills, setSkills] = useState("");
  const [college, setCollege] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [verifiedStatus, setVerifiedStatus] = useState("");

  const fetchCandidates = () => {
    setLoading(true);
    companyApi.getCandidates({ page, limit: 12, search, skills, college, minScore, verifiedStatus })
      .then(res => {
        setCandidates(res.candidates);
        setTotalPages(res.totalPages);
      })
      .catch(() => toast.error("Failed to load candidates"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchCandidates, 300);
    return () => clearTimeout(timer);
  }, [page, search, skills, college, minScore, verifiedStatus]);

  const getReadinessProps = (score) => {
    if (score >= 85) return { label: "Excellent", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" };
    if (score >= 70) return { label: "Strong", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800" };
    if (score >= 50) return { label: "Developing", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" };
    return { label: "Needs Improvement", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700" };
  };

  const getVerificationBadge = (count) => {
    if (count === 3) return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"><ShieldCheck size={12}/> Fully Verified</span>;
    if (count > 0) return <span className="flex items-center gap-1 text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"><ShieldAlert size={12}/> Partially Verified</span>;
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Candidate Discovery</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Search, evaluate, and shortlist top talent from our verified network.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2 text-sm font-bold text-slate-900 dark:text-white">
          <Filter size={16} className="text-indigo-500" /> Advanced Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search names or emails..." 
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <input 
              type="text" 
              placeholder="Required Skills (e.g. React, Node)" 
              value={skills}
              onChange={e => { setSkills(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <input 
              type="text" 
              placeholder="College / University" 
              value={college}
              onChange={e => { setCollege(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <select 
              value={minScore}
              onChange={e => { setMinScore(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:border-indigo-500 transition-colors text-slate-700 dark:text-slate-300"
            >
              <option value="0">All Readiness Scores</option>
              <option value="50">Developing+ (50+)</option>
              <option value="70">Strong+ (70+)</option>
              <option value="85">Excellent (85+)</option>
            </select>
          </div>
          <div>
            <select 
              value={verifiedStatus}
              onChange={e => { setVerifiedStatus(e.target.value); setPage(1); }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:border-indigo-500 transition-colors text-slate-700 dark:text-slate-300"
            >
              <option value="">All Verification Statuses</option>
              <option value="FULLY_VERIFIED">Fully Verified Only</option>
              <option value="PARTIALLY_VERIFIED">Partially Verified Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading && candidates.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-500 font-medium animate-pulse">Loading candidates...</div>
        ) : candidates.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-3xl p-16 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400"><Users size={24}/></div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No candidates found</h3>
            <p className="text-slate-500 max-w-sm mx-auto">We couldn't find any verified candidates matching your exact criteria. Try broadening your search.</p>
          </div>
        ) : (
          candidates.map(candidate => {
            const readiness = getReadinessProps(candidate.jobReadinessScore);
            return (
              <div key={candidate.id} className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-indigo-500/50 hover:shadow-md transition-all group flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    {candidate.avatarUrl ? (
                      <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-lg border border-indigo-200 dark:border-indigo-800/50">
                        {candidate.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-1.5">
                        {candidate.name} 
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs font-medium text-slate-500 truncate max-w-[120px]">{candidate.college || "No college listed"}</p>
                        {getVerificationBadge(candidate.verificationCount)}
                      </div>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${readiness.color}`}>
                    {readiness.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl p-3 text-center">
                    <div className="text-xl font-black text-slate-900 dark:text-white mb-0.5">{candidate.jobReadinessScore}<span className="text-xs text-slate-400 font-medium">/100</span></div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 flex items-center justify-center gap-1"><Target size={12}/> Readiness</div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl p-3 text-center">
                    <div className="text-xl font-black text-slate-900 dark:text-white mb-0.5">{candidate.passportScore}<span className="text-xs text-slate-400 font-medium">/100</span></div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 flex items-center justify-center gap-1"><BrainCircuit size={12}/> Passport</div>
                  </div>
                </div>

                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Skills</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(candidate.skills || []).slice(0, 4).map((skill, i) => (
                      <span key={i} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700">
                        {skill}
                      </span>
                    ))}
                    {(candidate.skills?.length > 4) && <span className="px-2.5 py-1 text-slate-400 text-xs font-bold">+{candidate.skills.length - 4}</span>}
                    {(!candidate.skills || candidate.skills.length === 0) && <span className="text-xs text-slate-500 italic">No skills listed</span>}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
                  <div className="text-xs font-bold text-slate-500">
                    {candidate.applicationsCount > 0 ? (
                      <span className="text-indigo-600 dark:text-indigo-400">{candidate.applicationsCount} application{candidate.applicationsCount > 1 ? 's' : ''} to you</span>
                    ) : (
                      "No applications yet"
                    )}
                  </div>
                  <Link 
                    to={`/company/candidates/${candidate.id}`}
                    className="flex items-center gap-1 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 group-hover:translate-x-1 transition-transform"
                  >
                    Review <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1} 
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-sm font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm font-bold text-slate-500 px-4">Page {page} of {totalPages}</span>
            <button 
              disabled={page === totalPages} 
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl disabled:opacity-50 text-sm font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
