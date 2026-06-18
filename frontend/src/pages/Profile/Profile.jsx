import { BadgeCheck, Camera, Github, Globe, Linkedin, Save, Upload, Award, ShieldCheck, CheckCircle2, ClipboardList, Target, Medal, Star, Sparkles, XCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { profileApi } from "../../api/profileApi";
import { dashboardApi } from "../../api/dashboardApi";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/axios";

// Radial progress ring component
function ProfileRing({ pct }) {
  const r = 42, circumference = 2 * Math.PI * r;
  const stroke = circumference * (1 - pct / 100);
  const color = pct >= 80 ? "#10b981" : pct >= 50 ? "#3b82f6" : "#f59e0b";
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={100} height={100} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="6" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circumference} strokeDashoffset={stroke} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div className="absolute text-center">
        <p className="text-xl font-black text-slate-900 dark:text-white leading-none">{pct}%</p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-1">profile</p>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  
  const [profile, setProfile] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  
  const [resumeFile, setResumeFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    Promise.all([
      profileApi.get(),
      dashboardApi.get().catch(() => null),
      api.get("/analytics/dashboard").then((res) => res.data).catch(() => null)
    ]).then(([prof, dash, analytics]) => {
      setProfile(prof);
      setDashboardData(dash);
      setAnalyticsData(analytics);
      
      reset({
        college: prof.college || "",
        branch: prof.branch || "",
        graduationYear: prof.graduationYear || "",
        skillsText: Array.isArray(prof.skills) ? prof.skills.join(", ") : "",
        linkedinUrl: prof.linkedinUrl || "",
        githubUrl: prof.githubUrl || "",
        portfolioUrl: prof.portfolioUrl || "",
      });
      if (prof.avatarUrl) setAvatarPreview(prof.avatarUrl);
    });
  }, [reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
    
    setUploading(true);
    profileApi.uploadAvatarFile(file)
      .then((updated) => { 
        setProfile(updated); 
        toast.success("Profile avatar updated!"); 
      })
      .catch(() => toast.error("Avatar upload failed."))
      .finally(() => setUploading(false));
  };

  const submit = async (payload) => {
    setSavingProfile(true);
    try {
      const updated = await profileApi.update({
        ...payload,
        skills: payload.skillsText.split(",").map((s) => s.trim()).filter(Boolean),
        linkedinUrl: payload.linkedinUrl || null,
        githubUrl: payload.githubUrl || null,
        portfolioUrl: payload.portfolioUrl || null,
      });
      setProfile(updated);
      toast.success("Profile settings updated!");
    } catch {
      toast.error("Failed to save profile modifications.");
    } finally {
      setSavingProfile(false);
    }
  };

  const uploadResume = async () => {
    if (!resumeFile) return;
    setUploading(true);
    try {
      const updated = await profileApi.uploadResumeFile(resumeFile);
      setProfile(updated);
      setResumeFile(null);
      toast.success("Resume document uploaded!");
    } catch {
      toast.error("Resume upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const initials = user?.name?.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  // Compute unlockable badges
  const achievements = [
    { id: "first_steps", label: "First Steps", desc: "Took first assessment", unlocked: (dashboardData?.assessmentsTaken > 0), icon: Star, color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
    { id: "integrity", label: "Integrity Pro", desc: "Tested with 100% clean check", unlocked: (analyticsData?.summary?.integrityRate === 100 && dashboardData?.assessmentsTaken > 0), icon: ShieldCheck, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
    { id: "high_flyer", label: "High Flyer", desc: "Scored 90%+ in tests", unlocked: (dashboardData?.bestScore >= 90), icon: Sparkles, color: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
    { id: "resume_ready", label: "Resume Ready", desc: "Uploaded profile resume", unlocked: !!profile?.resumeUrl, icon: Medal, color: "bg-purple-500/10 text-purple-500 border-purple-500/20" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your credentials, certifications, and links.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        
        {/* Left column sidebar details */}
        <div className="space-y-4">
          
          {/* Avatar card */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 text-center shadow-sm">
            <div className="relative inline-block mb-4">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 dark:border-slate-800 shadow" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center text-white text-2xl font-bold border-4 border-slate-100 dark:border-slate-800 shadow">
                  {initials}
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-500 hover:bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-md transition-colors"
              >
                <Camera size={14} />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>

            <div className="flex items-center justify-center gap-1.5 mb-1">
              <p className="font-bold text-slate-850 dark:text-white leading-tight">{user?.name}</p>
              {user?.isVerified && (
                <BadgeCheck size={16} className="text-emerald-500 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-none">{user?.email}</p>
          </div>

          {/* Completion status */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 text-center shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">Completion Tracker</p>
            <ProfileRing pct={profile?.profileCompletion || 0} />
            <p className="text-xs text-slate-450 dark:text-slate-550 mt-3.5 leading-relaxed">
              {profile?.profileCompletion < 100 ? "Complete fields to build recruitment matches." : "Your profile is fully complete! 🎉"}
            </p>
          </div>

          {/* Resume Upload Panel */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Resume Vault</p>
            {profile?.resumeUrl && (
              <button 
                type="button"
                onClick={() => setShowResumeModal(true)}
                className="w-full text-left text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline truncate"
              >
                View saved resume →
              </button>
            )}
            <label className="flex flex-col items-center gap-2 border-2 border-dashed border-slate-200 dark:border-slate-850 hover:border-emerald-400/50 hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 rounded-2xl py-5 px-3 cursor-pointer transition-colors">
              <Upload size={18} className="text-slate-400 dark:text-slate-600" />
              <span className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold text-center leading-tight">
                {resumeFile ? resumeFile.name : "Select PDF / DOCX file"}
              </span>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden"
                onChange={(e) => setResumeFile(e.target.files[0] || null)} />
            </label>
            {resumeFile && (
              <button onClick={uploadResume} disabled={uploading}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold py-2 rounded-xl transition-all shadow-md">
                <Upload size={12} /> {uploading ? "Uploading…" : "Save Resume"}
              </button>
            )}
          </div>

        </div>

        {/* Right column details */}
        <div className="space-y-6">
          
          {/* Assessment statistics summary */}
          <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4.5">Registry Statistics</h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center gap-3">
                <ClipboardList className="text-emerald-500 shrink-0" size={20} />
                <div>
                  <p className="text-lg font-black text-slate-850 dark:text-white leading-none">{dashboardData?.assessmentsTaken || 0}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">Completed tests</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center gap-3">
                <Target className="text-indigo-500 shrink-0" size={20} />
                <div>
                  <p className="text-lg font-black text-slate-850 dark:text-white leading-none">{Math.round(dashboardData?.bestScore || 0)}%</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">Best Accuracy</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center gap-3">
                <Award className="text-blue-500 shrink-0" size={20} />
                <div>
                  <p className="text-lg font-black text-slate-850 dark:text-white leading-none">{dashboardData?.topSkills?.length || 0}</p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">Verified Skills</p>
                </div>
              </div>
            </div>
          </section>

          {/* Achievement Badges section */}
          <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">Milestone Badges</h2>
            
            <div className="grid gap-3 sm:grid-cols-2">
              {achievements.map((ach) => {
                const Icon = ach.icon;
                return (
                  <div key={ach.id} className={`p-4.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                    ach.unlocked 
                      ? "bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-805" 
                      : "bg-slate-50/20 dark:bg-slate-950/10 border-slate-100 dark:border-slate-900 opacity-45 select-none"
                  }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      ach.unlocked ? ach.color : "bg-slate-100 dark:bg-slate-850 text-slate-400 border-slate-200"
                    }`}>
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-white">{ach.label}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-semibold">{ach.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Skill Ratings (Gold, Silver, Bronze badges) */}
          <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">Skill Rank Badges</h2>
            
            {(dashboardData?.topSkills || []).length === 0 ? (
              <p className="text-xs text-slate-450 dark:text-slate-500">No skill badges earned yet. Complete assessments to earn badges!</p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {(dashboardData?.topSkills || []).map((skill) => {
                  const score = skill.score;
                  const isGold = score >= 80;
                  const isSilver = score >= 60;
                  const rankLabel = isGold ? "Gold Badge" : isSilver ? "Silver Badge" : "Bronze Badge";
                  const rankColor = isGold 
                    ? "bg-amber-100/40 text-amber-700 dark:text-amber-450 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-900/30" 
                    : isSilver 
                    ? "bg-slate-100/55 text-slate-700 dark:text-slate-350 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800" 
                    : "bg-orange-100/30 text-orange-700 dark:text-orange-450 dark:bg-orange-950/20 border-orange-200/50 dark:border-orange-900/30";
                  
                  return (
                    <span key={skill.id} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${rankColor}`}>
                      <Award size={13} className="shrink-0" />
                      {skill.skillName} · {rankLabel}
                    </span>
                  );
                })}
              </div>
            )}
          </section>

          {/* Core edit profile form */}
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            
            {/* Academic profile */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">Academic Credentials</h2>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">College / University</label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="E.g., IIT Bombay" {...register("college")} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">Branch / Department</label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="E.g., CSE" {...register("branch")} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">Graduation Year</label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    type="number" placeholder="E.g., 2026" {...register("graduationYear")} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">Technical Skills</label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="E.g., SQL, Java, React" {...register("skillsText")} />
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Separate tags with commas</p>
                </div>
              </div>
            </div>

            {/* Social profiles */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">Social portfolios</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">
                    <Linkedin size={13} className="text-blue-600 shrink-0" /> LinkedIn
                  </label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="https://linkedin.com/in/username" {...register("linkedinUrl")} />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">
                    <Github size={13} className="text-slate-800 dark:text-slate-400 shrink-0" /> GitHub
                  </label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="https://github.com/username" {...register("githubUrl")} />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-550 tracking-wider mb-1.5">
                    <Globe size={13} className="text-emerald-600 shrink-0" /> Personal Website
                  </label>
                  <input className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950/40 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="https://yourportfolio.dev" {...register("portfolioUrl")} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={savingProfile}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md">
              {savingProfile ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : <Save size={16} />}
              {savingProfile ? "Saving alterations…" : "Save profile changes"}
            </button>

          </form>

        </div>

      </div>

      {/* Resume Preview Modal */}
      {showResumeModal && profile?.resumeUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-4xl h-full max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
              <div className="flex items-center gap-2">
                <ClipboardList className="text-emerald-500" size={18} />
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">Resume Preview</h2>
              </div>
              <button 
                onClick={() => setShowResumeModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-2 sm:p-4">
              <iframe 
                src={profile.resumeUrl} 
                title="Resume Preview"
                className="w-full h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white"
              />
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
