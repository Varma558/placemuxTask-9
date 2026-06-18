import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Activity, Award, BarChart3, BriefcaseBusiness, CheckCircle2, ClipboardList, 
  ShieldCheck, TrendingUp, UserRound, Sparkles, PlusCircle, ArrowUpRight, Zap 
} from "lucide-react";
import StatTile from "../../components/common/StatTile";
import { dashboardApi } from "../../api/dashboardApi";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/axios";

function ActivityIcon({ name }) {
  const icons = {
    REGISTER:       <UserRound className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
    LOGIN:          <Activity className="w-4 h-4 text-slate-600 dark:text-slate-400" />,
    EMAIL_VERIFIED: <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    ASSESSMENT_STARTED:   <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
    ASSESSMENT_SUBMITTED: <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
    PASSWORD_RESET: <Zap className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
  };
  return icons[name] || <Activity className="w-4 h-4 text-slate-400" />;
}

function ActivityText({ name }) {
  const map = {
    REGISTER:       "Created PlaceMux account",
    LOGIN:          "Signed into dashboard",
    EMAIL_VERIFIED: "Verified email address successfully",
    ASSESSMENT_STARTED:   "Started skill assessment",
    ASSESSMENT_SUBMITTED: "Submitted assessment for verification",
    PASSWORD_RESET: "Reset password key credentials",
  };
  return map[name] || name;
}

// Custom Progress Ring for Profile Completion / Scores
function ProgressRing({ pct, label, size = 110, strokeWidth = 8 }) {
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  const color = pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#6366f1";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute text-center">
        <span className="text-2xl font-extrabold text-slate-800 dark:text-white">{Math.round(pct)}%</span>
        {label && <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-bold mt-0.5 leading-none">{label}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.get(),
      api.get("/analytics/dashboard").then((res) => res.data).catch(() => null)
    ])
      .then(([dash, analytics]) => {
        setData({ ...dash, analytics });
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Welcome skeleton */}
        <div className="h-44 bg-slate-200 dark:bg-slate-800/50 rounded-3xl"></div>
        {/* Quick action skeleton */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800/50 rounded-2xl"></div>
          ))}
        </div>
        {/* Stats grid */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800/50 rounded-2xl"></div>
          ))}
        </div>
        {/* Chart + passport grid */}
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="h-80 bg-slate-200 dark:bg-slate-800/50 rounded-2xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800/50 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Aggregate readiness score based on bestScore (50%), skillsCount (30%), and profileCompletion (20%)
  const rawReadiness = (data?.bestScore * 0.5) + ((data?.topSkills?.length || 0) * 20 * 0.3) + (data?.profileCompletion * 0.2);
  const readinessScore = Math.min(Math.max(Math.round(rawReadiness), 10), 100);

  // Sparkline data
  const trendData = (data?.analytics?.scoreTrend || []).map((t) => ({
    name: `A${t.attempt}`,
    score: t.score
  }));

  return (
    <div className="space-y-7">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 dark:to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800/30">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3 uppercase tracking-wider">
              {greeting()}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight flex items-center gap-2.5">
              {user?.name || "Student"} <Sparkles className="text-amber-400 w-7 h-7 animate-pulse" />
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl leading-relaxed">
              Explore job role recommendations, take adaptive testing sessions, and verify your Skill Passport for recruiter reviews.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link to="/assessments" className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white text-sm font-semibold px-5 py-3 rounded-2xl transition-all shadow-lg shadow-emerald-500/20">
              <ClipboardList size={16} /> Take Assessment
            </Link>
            <Link to="/passport" className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 active:scale-95 text-white text-sm font-semibold px-5 py-3 rounded-2xl transition-all border border-white/10 backdrop-blur-md">
              Skill Passport <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        
        {/* Interactive glowing background spots */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] -mr-16 -mt-16 pointer-events-none"></div>
      </div>

      {/* Quick Action Grid */}
      <section className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[
          { label: "New Assessment", to: "/assessments", desc: "Start adaptives", icon: PlusCircle, color: "text-emerald-500 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-500/10" },
          { label: "Update Profile", to: "/profile", desc: "Build readiness", icon: UserRound, color: "text-blue-500 dark:text-blue-400 bg-blue-500/5 dark:bg-blue-500/10" },
          { label: "View Analytics", to: "/analytics", desc: "Track progress", icon: BarChart3, color: "text-indigo-500 dark:text-indigo-400 bg-indigo-500/5 dark:bg-indigo-500/10" },
          { label: "Recommended Jobs", to: "/recommendations", desc: "Role matching", icon: BriefcaseBusiness, color: "text-amber-500 dark:text-amber-400 bg-amber-500/5 dark:bg-amber-500/10" }
        ].map((act, i) => (
          <Link key={i} to={act.to} className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${act.color}`}>
              <act.icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{act.label}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">{act.desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Stats Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Assessments completed" value={data?.assessmentsTaken || 0} sublabel="adaptive assessment sessions" tone="amber" icon={ClipboardList} />
        <StatTile label="Highest score" value={`${Math.round(data?.bestScore || 0)}%`} sublabel="across verified test sessions" tone="mint" icon={Award} />
        <StatTile label="Average score" value={`${Math.round(data?.averageScore || 0)}%`} sublabel="performance benchmark" tone="blue" icon={TrendingUp} />
      </div>

      {/* Double Column Chart / Readiness Overview */}
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        
        {/* Trend Area Chart Card */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Recent Score Trend</h2>
            </div>
            <Link to="/analytics" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">Full Analytics →</Link>
          </div>

          <div className="flex-1">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: "#0f172a", border: "none", borderRadius: "10px", color: "#fff", fontSize: "11px" }}
                    itemStyle={{ color: "#10b981" }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[180px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                <BarChart3 size={32} className="mb-2 text-slate-300 dark:text-slate-700" />
                <p className="text-xs">Take your first assessment to view trend lines.</p>
              </div>
            )}
          </div>
        </section>

        {/* Passport Readiness circular indicator */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col items-center justify-center text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 self-start">Job Readiness Summary</p>
          <div className="flex justify-center mb-4">
            <ProgressRing pct={readinessScore} label="Ready" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {readinessScore >= 80 ? "Highly Recruit-Ready! 🚀" : readinessScore >= 60 ? "Profile Looking Good!" : "Needs Assessment practice"}
            </p>
            <div className="flex gap-2 justify-center mt-2.5">
              <span className="text-[11px] font-semibold text-slate-400">Profile: {data?.profileCompletion}%</span>
              <span className="text-[11px] text-slate-300 dark:text-slate-700">•</span>
              <span className="text-[11px] font-semibold text-slate-400">Skills: {data?.topSkills?.length || 0} verified</span>
            </div>
          </div>
        </section>

      </div>

      {/* Grid containing Skill Progress, Recommended Jobs, and Timeline */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Skill Progress */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="flex items-center justify-between px-5 py-4.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20">
            <div className="flex items-center gap-2">
              <Award size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Skill Passports</h2>
            </div>
            <Link to="/passport" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">View All</Link>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
            {(data?.topSkills || []).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400 dark:text-slate-500">
                <ShieldCheck size={26} className="mb-2 text-slate-300 dark:text-slate-700" />
                No skills verified yet. Pass an assessment to generate your Passport credentials.
              </div>
            ) : (
              (data?.topSkills || []).map((skill) => {
                const isHigh = skill.score >= 80;
                const isMedium = skill.score >= 60;
                const barColor = isHigh ? "bg-emerald-500" : isMedium ? "bg-blue-500" : "bg-amber-500";
                const textColor = isHigh ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20" : isMedium ? "text-blue-700 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/20" : "text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20";
                
                return (
                  <div className="px-5 py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors" key={skill.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-bold text-slate-850 dark:text-slate-200 truncate">{skill.skillName}</span>
                        <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${textColor}`}>
                        {Math.round(skill.score)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${skill.score}%` }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recommended Jobs */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="flex items-center justify-between px-5 py-4.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20">
            <div className="flex items-center gap-2">
              <BriefcaseBusiness size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Job Matches</h2>
            </div>
            <Link to="/recommendations" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">Explore</Link>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
            {(data?.recommendations || []).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400 dark:text-slate-500">
                <BriefcaseBusiness size={26} className="mb-2 text-slate-300 dark:text-slate-700" />
                Get matches computed from your Skill Passport assessments.
              </div>
            ) : (
              (data?.recommendations || []).map((item) => (
                <div className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors" key={item.id}>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-slate-850 dark:text-slate-250 truncate">{item.role.roleName}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5 leading-relaxed">{item.role.description}</p>
                  </div>
                  <div className="ml-4 flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{Math.round(item.matchScore)}%</span>
                    <ArrowUpRight size={13} className="text-slate-400" />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Activity Timeline */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[350px]">
          <div className="flex items-center justify-between px-5 py-4.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">Recent Activity</h2>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {(data?.recentActivity || []).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400 dark:text-slate-500">
                <Activity size={26} className="mb-2 text-slate-300 dark:text-slate-700" />
                Activities log is currently empty.
              </div>
            ) : (
              (data?.recentActivity || []).map((event) => (
                <div className="flex items-start gap-3.5 relative" key={event.id}>
                  <div className="w-8 h-8 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-center shrink-0">
                    <ActivityIcon name={event.eventName} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                      <ActivityText name={event.eventName} />
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      {new Date(event.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>

    </div>
  );
}
