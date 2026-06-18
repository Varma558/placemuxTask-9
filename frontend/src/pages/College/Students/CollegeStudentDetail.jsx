import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { collegeApi } from "../../../api/collegeApi";
import { toast } from "react-toastify";
import { ArrowLeft, User, GraduationCap, MapPin, Briefcase, FileText, CheckCircle, ShieldAlert, Shield, ShieldCheck } from "lucide-react";

export default function CollegeStudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    collegeApi.getStudentById(id)
      .then(res => setStudent(res.data))
      .catch(() => toast.error("Failed to load student details"))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleVerification = async (field, currentValue) => {
    if (!window.confirm(`Are you sure you want to ${currentValue ? "revoke" : "verify"} this record?`)) return;
    
    setVerifying(true);
    try {
      const data = {};
      data[field] = !currentValue;
      
      const res = await collegeApi.verifyStudent(id, data);
      setStudent(prev => ({
        ...prev,
        profile: { ...prev.profile, ...res.data },
        verificationCount: prev.verificationCount + (currentValue ? -1 : 1)
      }));
      toast.success("Verification updated successfully.");
    } catch (err) {
      toast.error("Failed to update verification.");
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse text-slate-500">Loading student details...</div>;
  if (!student) return <div className="p-8 text-center text-red-500">Student not found.</div>;

  const p = student.profile || {};

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link to="/college/students" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
        <ArrowLeft size={16} /> Back to Students
      </Link>

      {/* Header Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col md:flex-row items-start md:items-center gap-6 shadow-sm">
        {p.avatarUrl ? (
          <img src={p.avatarUrl} alt={student.name} className="w-24 h-24 rounded-full object-cover border-4 border-slate-50 dark:border-slate-800" />
        ) : (
          <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-3xl font-black border-4 border-slate-50 dark:border-slate-800">
            {student.name.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            {student.name}
            {student.verificationCount === 3 && <ShieldCheck size={24} className="text-emerald-500" title="Fully Verified" />}
          </h1>
          <p className="text-slate-500 font-medium mt-1">{student.email}</p>
          <div className="flex flex-wrap gap-4 mt-4">
            {p.department && <div className="flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-400"><GraduationCap size={16}/> {p.department}</div>}
            {p.graduationYear && <div className="flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-400"><Briefcase size={16}/> Class of {p.graduationYear}</div>}
          </div>
        </div>

        {/* Verification Progress */}
        <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 min-w-[200px] text-center">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Verification Progress</p>
          <div className="text-3xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
            {student.verificationCount} <span className="text-lg text-slate-400">/ 3</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 mt-3">
            <div className="bg-blue-600 h-2.5 rounded-full transition-all" style={{ width: `${(student.verificationCount/3)*100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Verification Actions Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">Verification Workflows</h2>
            <div className="space-y-4">
              
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">Enrollment</p>
                  <p className="text-xs text-slate-500 mt-0.5">Verify student identity</p>
                </div>
                <button 
                  onClick={() => toggleVerification("enrollmentVerified", p.enrollmentVerified)}
                  disabled={verifying}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${p.enrollmentVerified ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'}`}
                >
                  {p.enrollmentVerified ? "Revoke" : "Verify"}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">Profile Data</p>
                  <p className="text-xs text-slate-500 mt-0.5">Verify skills & projects</p>
                </div>
                <button 
                  onClick={() => toggleVerification("profileVerified", p.profileVerified)}
                  disabled={verifying}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${p.profileVerified ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'}`}
                >
                  {p.profileVerified ? "Revoke" : "Verify"}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">Resume</p>
                  <p className="text-xs text-slate-500 mt-0.5">Verify uploaded document</p>
                </div>
                <button 
                  onClick={() => toggleVerification("resumeVerified", p.resumeVerified)}
                  disabled={verifying}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${p.resumeVerified ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'}`}
                >
                  {p.resumeVerified ? "Revoke" : "Verify"}
                </button>
              </div>

            </div>
          </div>

          {/* Key Metrics */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">Performance Metrics</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500">Readiness Score</span>
                <span className="text-lg font-black text-slate-900 dark:text-white">{Math.round(p.currentReadinessScore || 0)}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500">Assessment Average</span>
                <span className="text-lg font-black text-slate-900 dark:text-white">{Math.round(p.currentAssessmentAverage || 0)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-500">Skill Passport</span>
                <span className="text-lg font-black text-slate-900 dark:text-white">{Math.round(p.currentPassportScore || 0)}/100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2"><User size={20}/> About</h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{p.bio || "No bio provided."}</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {(p.skills || []).map((skill, idx) => (
                <span key={idx} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 py-1.5 rounded-lg text-sm font-bold border border-slate-200 dark:border-slate-700">
                  {skill}
                </span>
              ))}
              {(!p.skills || p.skills.length === 0) && <p className="text-sm text-slate-500 italic">No skills listed.</p>}
            </div>
          </div>

          {p.resumeUrl && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2"><FileText size={20}/> Resume</h2>
                <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-600 hover:underline">Download PDF</a>
              </div>
              <iframe src={p.resumeUrl} className="w-full h-96 rounded-xl border border-slate-200 dark:border-slate-800" title="Resume Preview"></iframe>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
