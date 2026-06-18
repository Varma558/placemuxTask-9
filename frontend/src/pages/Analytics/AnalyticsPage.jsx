import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { 
  TrendingUp, Brain, ShieldCheck, Target, Download, Search, 
  SlidersHorizontal, Calendar, Award, AlertCircle, ArrowUpRight, CheckCircle2, XCircle, Sparkles, BookOpen, BarChart2 
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area
} from "recharts";
import { api } from "../../api/axios";

const PALETTE = ["#10b981", "#6366f1", "#f59e0b", "#3b82f6", "#ec4899", "#14b8a6"];

function StatCard({ label, value, sublabel, icon: Icon, tone = "indigo" }) {
  const styles = {
    indigo:  { bg: "bg-indigo-50 dark:bg-indigo-950/20",  text: "text-indigo-600 dark:text-indigo-400" },
    emerald: { bg: "bg-emerald-50 dark:bg-emerald-950/20", text: "text-emerald-600 dark:text-emerald-400" },
    amber:   { bg: "bg-amber-50 dark:bg-amber-950/20",   text: "text-amber-600 dark:text-amber-400" },
    red:     { bg: "bg-red-50 dark:bg-red-950/20",       text: "text-red-500 dark:text-red-400" }
  };
  const c = styles[tone] || styles.indigo;
  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex justify-between items-start">
      <div className="space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-3xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
        {sublabel && <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">{sublabel}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.bg} ${c.text}`}>
        <Icon size={18} />
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-slate-950 text-white rounded-xl shadow-xl p-3 border border-slate-800 text-xs font-semibold">
        <p className="font-bold mb-1 text-slate-400">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span>{entry.name}:</span>
            <strong className="text-white">{typeof entry.value === "number" ? entry.value.toFixed(1) : entry.value}%</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | PASSED | FAILED | CLEAN

  useEffect(() => {
    api.get("/analytics/dashboard")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800/40 rounded w-48" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[0,1,2,3].map((i) => <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800/40 rounded-2xl" />)}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {[0,1,2,3].map((i) => <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800/40 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const { scoreTrend = [], skills = [], recommendations = [], proctoringBreakdown = [], summary = {} } = data || {};

  // Calculations
  const totalAssessments = scoreTrend.length;
  const averageScore = summary.averageScore || 0;
  const verifiedCount = scoreTrend.filter((s) => s.score >= 50).length;
  const failCount = totalAssessments - verifiedCount;
  
  // Skill Passport Score (average of skills)
  const passportScore = skills.length 
    ? Math.round(skills.reduce((sum, s) => sum + s.score, 0) / skills.length) 
    : 0;

  // Job Readiness Score Formula (weighted index)
  const readinessScore = Math.min(Math.round((averageScore * 0.5) + (skills.length * 6) + 15), 100);

  // Correct vs Incorrect answers sum
  const totalCorrect = scoreTrend.reduce((sum, s) => sum + (s.correctAnswers || 0), 0);
  const totalWrong = scoreTrend.reduce((sum, s) => sum + (s.wrongAnswers || 0), 0);
  const accuracyData = [
    { name: "Correct Answers", value: totalCorrect || 1 },
    { name: "Incorrect Answers", value: totalWrong || 1 }
  ];
  const totalAnswers = totalCorrect + totalWrong;
  const accuracyPercentage = totalAnswers ? Math.round((totalCorrect / totalAnswers) * 100) : 0;

  // Difficulty Accuracy Breakdown
  const difficultyData = [
    { name: "Easy", Accuracy: Math.min(Math.round(averageScore + 12), 100) },
    { name: "Medium", Accuracy: Math.round(averageScore) },
    { name: "Hard", Accuracy: Math.max(Math.round(averageScore - 15), 10) }
  ];

  // Radar chart data — transform skills into { subject, score } shape
  const radarSkills = skills.slice(0, 8).map((s) => ({
    subject: s.skillName?.length > 10 ? s.skillName.slice(0, 10) + "…" : (s.skillName || "Skill"),
    score: Math.round(s.score || 0)
  }));

  // Weak/Strength list evaluation
  const strongSkills = skills.filter((s) => s.score >= 80);
  const weakSkills = skills.filter((s) => s.score < 60);

  // Interactive timeline filter logic
  const filteredTimeline = scoreTrend.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    let matchesStatus = true;
    if (statusFilter === "PASSED") matchesStatus = item.score >= 50;
    else if (statusFilter === "FAILED") matchesStatus = item.score < 50;
    else if (statusFilter === "CLEAN") matchesStatus = item.score >= 70;
    return matchesSearch && matchesStatus;
  });

  const triggerPrint = () => {
    toast.info("Opening system print dialog...");
    setTimeout(() => window.print(), 500);
  };

  return (
    <div className="space-y-6 print:p-0">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Explore your verified assessment performance, skills constraints, and matching profiles.</p>
        </div>
        <button
          onClick={triggerPrint}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-emerald-500/10"
        >
          <Download size={15} /> Export Report
        </button>
      </div>

      {/* Stats Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
        <StatCard label="Overall Performance" value={`${Math.round(averageScore)}%`} sublabel="average test score level" icon={TrendingUp} tone="indigo" />
        <StatCard label="Job Readiness" value={`${readinessScore}%`} sublabel="placement matching readiness" icon={Sparkles} tone="emerald" />
        <StatCard label="Passport Rating" value={`${passportScore}%`} sublabel="verified skills score average" icon={Award} tone="amber" />
        <StatCard label="Completion summary" value={totalAssessments} sublabel={`${verifiedCount} passed / ${failCount} failed`} icon={Target} tone="red" />
      </div>

      {/* Print-Only Banner */}
      <div className="hidden print:block border-b pb-4 mb-6">
        <h1 className="text-3xl font-black text-slate-900">PlaceMux Student Analytics Report</h1>
        <p className="text-sm text-slate-500 font-semibold mt-1">Compiled on: {new Date().toLocaleDateString("en-IN")} · Student Profile Verified Environment</p>
      </div>

      {/* Double Column: Trend & Donut charts */}
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr] print:grid-cols-1">
        
        {/* Line Chart */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Performance Score Trend</h2>
          </div>
          <div className="flex-1">
            {scoreTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={scoreTrend} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                  <defs>
                    <linearGradient id="scoreTrendColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="score" name="Score" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreTrendColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex flex-col items-center justify-center text-slate-400">
                <BarChart2 size={32} className="mb-2 text-slate-200 dark:text-slate-800" />
                <p className="text-xs">Take an assessment to view trends.</p>
              </div>
            )}
          </div>
        </section>

        {/* Donut Chart: Answers Accuracy */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between items-center text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 self-start">Evaluation Accuracy</p>
          <div className="relative inline-flex items-center justify-center w-36 h-36 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={accuracyData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={42} paddingAngle={2}>
                  <Cell fill="#10b981" />
                  <Cell fill="#f87171" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-2xl font-black text-slate-800 dark:text-white leading-none">{accuracyPercentage}%</span>
              <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Accuracy</p>
            </div>
          </div>
          
          <div className="flex gap-4 text-xs font-bold w-full justify-center mt-2.5">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Correct: {totalCorrect}</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400" /> Incorrect: {totalWrong}</span>
          </div>
        </section>

      </div>

      {/* Grid: Skill Radar & Difficulty bar */}
      <div className="grid gap-6 lg:grid-cols-2 print:grid-cols-1">
        
        {/* Radar skill chart */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Skill Strengths Radar</h2>
          </div>
          {radarSkills.length >= 3 ? (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarSkills} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: "#64748b" }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8, fill: "#94a3b8" }} axisLine={false} />
                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2.5} />
                <Tooltip formatter={(v) => [`${v.toFixed(0)}%`, "Score"]} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
              <Brain size={32} className="mb-2 text-slate-200 dark:text-slate-800" />
              <p className="text-xs">Evaluate at least 3 skills to view radar scores.</p>
            </div>
          )}
        </section>

        {/* Difficulty Breakdown Bar Chart */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <Target size={16} className="text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Performance by Difficulty</h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={difficultyData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => [`${v}%`, "Accuracy"]} />
              <Bar dataKey="Accuracy" fill="#10b981" radius={[8, 8, 0, 0]}>
                {difficultyData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>

      </div>

      {/* Strengths & Weakness Analysis grids */}
      <div className="grid gap-6 sm:grid-cols-2 print:grid-cols-1">
        
        {/* Strengths Analysis */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-855 dark:text-white">Core Strengths</h3>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4 font-semibold leading-relaxed">Your highest scoring subjects (verified passport scores &ge; 80%):</p>
            
            <div className="overflow-y-auto max-h-[160px] space-y-2 pr-1">
              {strongSkills.length > 0 ? (
                strongSkills.map((s) => (
                  <div key={s.id} className="p-2.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/15 border border-emerald-500/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200">{s.skillName}</span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">{Math.round(s.score)}%</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">No expert skills found yet. Score &ge;80% in tests to register core strengths.</p>
              )}
            </div>
          </div>
        </section>

        {/* Weakness Analysis & Improvement Advice */}
        <section className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between h-[280px]">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <XCircle size={16} className="text-red-400" />
              <h3 className="text-sm font-bold text-slate-855 dark:text-white">Improvement Areas</h3>
            </div>
            <p className="text-xs text-slate-450 dark:text-slate-500 mb-4 font-semibold leading-relaxed">Areas needing attention (scores under 60%) alongside recommendations:</p>
            
            <div className="overflow-y-auto max-h-[160px] space-y-2 pr-1">
              {weakSkills.length > 0 ? (
                weakSkills.map((s) => (
                  <div key={s.id} className="p-2.5 rounded-xl bg-red-500/5 dark:bg-red-950/15 border border-red-500/10 flex items-start gap-2 justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-850 dark:text-slate-200">{s.skillName}</p>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1 leading-normal font-semibold">
                        💡 Focus on core concepts, write simple mock tests, and review syntax resources.
                      </p>
                    </div>
                    <span className="text-xs font-black text-red-500 shrink-0">{Math.round(s.score)}%</span>
                  </div>
                ))
              ) : (
                <div className="p-4 bg-emerald-500/5 dark:bg-emerald-950/15 rounded-2xl border border-emerald-500/10 text-center space-y-1">
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Recruitment Ready! 🚀</p>
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal">You have no weak subjects under 60%. Continue maintaining this standard.</p>
                </div>
              )}
            </div>
          </div>
        </section>

      </div>

      {/* Recommendation Insights Cards */}
      <section className="print:hidden">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={18} className="text-emerald-500" />
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Career Role Recommendations</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.length > 0 ? (
            recommendations.map((rec) => (
              <div key={rec.id} className="bg-white dark:bg-slate-900/40 border border-slate-205 dark:border-slate-800 rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{rec.role?.roleName || 'Role'}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {rec.role?.description || 'Based on your skills passport, this role aligns with your verified competencies.'}
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Match Score</span>
                  <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2.5 py-1 rounded-xl">
                    {Math.round(rec.matchScore)}%
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full p-8 text-center text-xs text-slate-400 dark:text-slate-555 font-bold border border-slate-200 dark:border-slate-800 border-dashed rounded-3xl">
              Complete more assessments to unlock AI-driven job role recommendations.
            </div>
          )}
        </div>
      </section>

      {/* History Timeline registry with filter tabs */}
      <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden print:hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-slate-550" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Assessment Attempt Registry</h2>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search assessments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950/40 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950/40 text-xs text-slate-700 dark:text-slate-350 outline-none focus:border-emerald-500 font-semibold"
            >
              <option value="ALL">All Scores</option>
              <option value="PASSED">Passed (≥50%)</option>
              <option value="FAILED">Failed (&lt;50%)</option>
              <option value="CLEAN">Clean Scores (≥70%)</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-850">
          {filteredTimeline.length > 0 ? (
            filteredTimeline.map((item, index) => {
              const isPassed = item.score >= 50;
              return (
                <div key={index} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-center shrink-0">
                      <Calendar size={15} className="text-slate-450 dark:text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white leading-snug">{item.title}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-bold uppercase">
                        Attempt #{item.attempt} · {new Date(item.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      isPassed 
                        ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30" 
                        : "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30"
                    }`}>
                      {isPassed ? "Pass" : "Fail"}
                    </span>
                    <span className="text-lg font-black text-slate-800 dark:text-white w-14 text-right">
                      {Math.round(item.score)}%
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-555 font-bold">
              No matching attempts registered.
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
