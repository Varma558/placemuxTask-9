import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { companyApi } from "../../../api/companyApi";
import { toast } from "react-toastify";
import { ArrowLeft, CheckCircle, MapPin, GraduationCap, Mail, Phone, Download, FileText, Target, BrainCircuit, Activity, Briefcase, ChevronDown, ShieldCheck, ShieldAlert } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function CandidateProfile() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  // Application Status State
  const [updatingApp, setUpdatingApp] = useState(null);

  useEffect(() => {
    companyApi.getCandidateProfile(id)
      .then(res => setCandidate(res))
      .catch(() => toast.error("Failed to load candidate profile"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateApplication = async (appId, newStatus) => {
    setUpdatingApp(appId);
    try {
      await companyApi.updateApplicationStatus(appId, newStatus);
      toast.success(`Application moved to ${newStatus}`);
      setCandidate(prev => ({
        ...prev,
        jobApplications: prev.jobApplications.map(app => app.id === appId ? { ...app, status: newStatus } : app)
      }));
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setUpdatingApp(null);
    }
  };

  const getReadinessProps = (score) => {
    if (score >= 85) return { label: "Excellent", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" };
    if (score >= 70) return { label: "Strong", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800" };
    if (score >= 50) return { label: "Developing", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800" };
    return { label: "Needs Improvement", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700" };
  };

  const getVerificationBadge = (count) => {
    if (count === 3) return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"><ShieldCheck size={14}/> Fully Verified</span>;
    if (count > 0) return <span className="flex items-center gap-1 text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"><ShieldAlert size={14}/> Partially Verified</span>;
    return null;
  };

  if (loading) return <div className="p-10 text-center text-slate-500 font-medium animate-pulse">Loading candidate profile...</div>;
  if (!candidate) return <div className="p-10 text-center text-slate-500">Candidate not found</div>;

  const readiness = getReadinessProps(candidate.profile?.currentReadinessScore || 0);
  
  let vCount = 0;
  if (candidate.profile?.enrollmentVerified) vCount++;
  if (candidate.profile?.profileVerified) vCount++;
  if (candidate.profile?.resumeVerified) vCount++;

  // Format passport data for radar chart
  const passportData = (candidate.skillPassports || []).map(p => ({
    subject: p.skillName,
    A: p.score,
    fullMark: 100,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-2">
        <Link to="/company/candidates" className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          <ArrowLeft size={18} className="text-slate-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            {candidate.name}
            {getVerificationBadge(vCount)}
          </h1>
          <p className="text-sm font-medium text-slate-500">Profile & Assessment Review</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Student Details & Resume */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Profile Card */}
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1.5 ${readiness.color.split(' ')[0]}`}></div>
            {candidate.profile?.avatarUrl ? (
              <img src={candidate.profile.avatarUrl} alt={candidate.name} className="w-24 h-24 rounded-full object-cover border-4 border-slate-50 dark:border-slate-800 shadow-sm mb-4" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-3xl border-4 border-slate-50 dark:border-slate-800 shadow-sm mb-4">
                {candidate.name.charAt(0).toUpperCase()}
              </div>
            )}
            
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{candidate.name}</h2>
            <div className="flex flex-col items-center gap-1.5 mt-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Mail size={14}/> {candidate.email}</span>
              <span className="flex items-center gap-1.5"><GraduationCap size={14}/> {candidate.profile?.collegeEntity?.name || candidate.profile?.college || "No college specified"}</span>
              {candidate.profile?.graduationYear && <span className="flex items-center gap-1.5"><MapPin size={14}/> Class of {candidate.profile.graduationYear}</span>}
            </div>

            <div className="mt-6 w-full pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Job Readiness</p>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-bold ${readiness.color}`}>
                  {candidate.jobReadinessScore} / 100
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Passport Score</p>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-sm font-bold">
                  {candidate.passportScore} / 100
                </div>
              </div>
            </div>
          </div>

          {/* Key Skills */}
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Target size={18} className="text-indigo-500"/> Key Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(candidate.profile?.skills || []).map((skill, i) => (
                <span key={i} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-800">
                  {skill}
                </span>
              ))}
              {(!candidate.profile?.skills || candidate.profile.skills.length === 0) && <p className="text-sm text-slate-500">No skills listed</p>}
            </div>
          </div>

          {/* Resume View */}
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2"><FileText size={18} className="text-indigo-500"/> Resume</h3>
              {candidate.profile?.resumeUrl && (
                <a href={candidate.profile.resumeUrl} target="_blank" rel="noreferrer" className="p-2 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors tooltip-trigger">
                  <Download size={16}/>
                </a>
              )}
            </div>
            
            {candidate.profile?.resumeUrl ? (
              <div className="flex-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden relative group">
                <iframe src={`${candidate.profile.resumeUrl}#toolbar=0`} className="w-full h-full" title="Resume" />
                <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                  <a href={candidate.profile.resumeUrl} target="_blank" rel="noreferrer" className="px-6 py-3 bg-white text-slate-900 rounded-xl font-bold flex items-center gap-2 shadow-xl hover:scale-105 transition-transform">
                    <FileText size={18}/> Open Full Screen
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6">
                <FileText size={32} className="text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">No Resume Available</p>
                <p className="text-xs text-slate-500">This candidate hasn't uploaded a resume yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Assessments, Passport, Pipeline */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Applications Pipeline */}
          {candidate.jobApplications.length > 0 && (
            <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Briefcase size={18} className="text-indigo-500"/> Application Pipeline</h3>
              <div className="space-y-3">
                {candidate.jobApplications.map(app => (
                  <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-950/50">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">{app.job.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <select 
                        disabled={updatingApp === app.id}
                        value={app.status}
                        onChange={(e) => handleUpdateApplication(app.id, e.target.value)}
                        className={`px-3 py-1.5 text-sm font-bold rounded-lg border outline-none appearance-none pr-8 relative cursor-pointer
                          ${app.status === 'APPLIED' ? 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300' :
                            app.status === 'REVIEWED' ? 'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400' :
                            app.status === 'SHORTLISTED' ? 'bg-purple-100 border-purple-200 text-purple-700 dark:bg-purple-900/30 dark:border-purple-800 dark:text-purple-400' :
                            app.status === 'INTERVIEWING' ? 'bg-amber-100 border-amber-200 text-amber-700 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400' :
                            app.status === 'SELECTED' ? 'bg-emerald-100 border-emerald-200 text-emerald-700 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400' :
                            'bg-red-100 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400'
                          }`}
                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                      >
                        <option value="APPLIED">Applied</option>
                        <option value="REVIEWED">Reviewed</option>
                        <option value="SHORTLISTED">Shortlisted</option>
                        <option value="INTERVIEWING">Interviewing</option>
                        <option value="SELECTED">Selected</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Skill Passport Radar */}
            <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2"><BrainCircuit size={18} className="text-indigo-500"/> Skill Passport</h3>
              <p className="text-xs text-slate-500 mb-6">Competency mapping based on verified assessments.</p>
              
              {passportData.length > 0 ? (
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={passportData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 700 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[250px] flex items-center justify-center bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="text-sm font-medium text-slate-400">Not enough passport data</p>
                </div>
              )}
            </div>

            {/* AI Recommendations */}
            <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">✨ Suggested Roles</h3>
              <p className="text-xs text-slate-500 mb-6">AI recommendations based on candidate's passport.</p>
              
              {candidate.recommendations && candidate.recommendations.length > 0 ? (
                <div className="space-y-3">
                  {candidate.recommendations.slice(0, 4).map(rec => (
                    <div key={rec.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 flex justify-between items-center">
                      <div className="font-bold text-slate-900 dark:text-white text-sm">{rec.role.roleName}</div>
                      <div className="text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 px-2 py-1 rounded-lg">
                        {Math.round(rec.matchScore)}% Match
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-[200px] flex items-center justify-center bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="text-sm font-medium text-slate-400">No recommendations available</p>
                </div>
              )}
            </div>
          </div>

          {/* Assessment History */}
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><Activity size={18} className="text-indigo-500"/> Assessment History</h3>
            
            {candidate.scores && candidate.scores.length > 0 ? (
              <div className="space-y-4">
                {candidate.scores.map(score => (
                  <div key={score.id} className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {score.session?.assessment?.title || "Unknown Assessment"}
                        {score.verified && <CheckCircle size={14} className="text-blue-500" />}
                      </h4>
                      <div className="text-xs text-slate-500 flex items-center gap-3 mt-1.5">
                        <span>{new Date(score.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{score.session?.assessment?.durationMinutes} mins</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-400 mb-0.5">Integrity</div>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded border 
                          ${score.integrityVerdict === 'CLEAN' ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400' :
                            score.integrityVerdict === 'FLAGGED' ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400' :
                            'bg-amber-50 border-amber-200 text-amber-600 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400'}`}
                        >
                          {score.integrityVerdict}
                        </span>
                      </div>
                      <div className="w-16 h-16 rounded-full border-4 border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center">
                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">{score.percentage}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No assessments taken</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
