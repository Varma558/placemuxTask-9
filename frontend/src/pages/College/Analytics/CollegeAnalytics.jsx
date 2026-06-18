import { useEffect, useState } from "react";
import { collegeApi } from "../../../api/collegeApi";
import { toast } from "react-toastify";
import { BarChart3, TrendingUp, CheckCircle, Target, Users, ShieldAlert, Award, Building2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

function KPICard({ title, value, subtitle, icon: Icon, colorClass }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${colorClass}`}>
        <Icon size={24} />
      </div>
      <div>
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{title}</h3>
        <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{value}</div>
        {subtitle && <p className="text-xs font-medium text-slate-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function CollegeAnalytics() {
  const [overview, setOverview] = useState(null);
  const [assessments, setAssessments] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      collegeApi.getAnalyticsOverview(),
      collegeApi.getAssessmentMonitoring(),
      collegeApi.getRecruiterActivity()
    ])
    .then(([overviewData, assessmentData, activityData]) => {
      setOverview(overviewData);
      setAssessments(assessmentData);
      setActivity(activityData);
    })
    .catch(err => toast.error("Failed to load analytics data"))
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500 font-bold animate-pulse">Loading Analytics Dashboard...</div>;
  if (!overview || !assessments || !activity) return null;

  const readinessData = [
    { name: 'Excellent', value: overview.readinessMetrics.excellent },
    { name: 'Strong', value: overview.readinessMetrics.strong },
    { name: 'Developing', value: overview.readinessMetrics.developing },
    { name: 'Needs Improvement', value: overview.readinessMetrics.needsImprovement },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="text-indigo-500" />
          Analytics & Intelligence
        </h1>
        <p className="text-slate-500 text-sm mt-1">Holistic view of placements, assessments, and recruiter engagement.</p>
      </div>

      {/* PLACEMENTS KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Total Placements" 
          value={overview.placementMetrics.totalPlacements} 
          subtitle={`${overview.placementMetrics.placementRate.toFixed(1)}% of students`}
          icon={Target} 
          colorClass="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400" 
        />
        <KPICard 
          title="Avg Package" 
          value={`$${(overview.placementMetrics.averagePackage || 0).toLocaleString()}`} 
          subtitle={`Highest: $${(overview.placementMetrics.highestPackage || 0).toLocaleString()}`}
          icon={TrendingUp} 
          colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400" 
        />
        <KPICard 
          title="Avg Assessment Score" 
          value={`${assessments.averageScore.toFixed(1)}%`} 
          subtitle={`${assessments.participationRate.toFixed(1)}% participation rate`}
          icon={CheckCircle} 
          colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400" 
        />
        <KPICard 
          title="Integrity Violations" 
          value={assessments.integrityViolations} 
          subtitle="Flagged sessions"
          icon={ShieldAlert} 
          colorClass="bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* READINESS DISTRIBUTION */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Readiness Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={readinessData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {readinessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4 text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Excellent</span>
            <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Strong</span>
            <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-amber-500"></div> Developing</span>
            <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-red-500"></div> Needs Imp.</span>
          </div>
        </div>

        {/* RECRUITER FUNNEL / ACTIVITY */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Building2 className="text-indigo-500" size={20}/> Top Recruiter Activity
          </h3>
          <div className="space-y-4">
            {activity.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-10">No recruiter activity found.</p>
            ) : (
              activity.slice(0, 5).map(c => (
                <div key={c.companyId} className="flex flex-col gap-2 p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950/50">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{c.companyName}</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded">
                      {c.selected} Hires
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                    <span>{c.applications} Apps</span>
                    <span>→</span>
                    <span>{c.shortlisted} Shortlisted ({c.shortlistRate.toFixed(0)}%)</span>
                    <span>→</span>
                    <span>{c.interviewed} Interviewed</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DEPARTMENT PERFORMANCE */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Department Placement Rates</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.departmentMetrics} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="department" type="category" width={100} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="placementRate" name="Placement %" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* TOP PERFORMERS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Award className="text-amber-500" size={20}/> Top Performers
          </h3>
          <div className="space-y-3">
            {assessments.topPerformers.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-10">No assessment data available.</p>
            ) : (
              assessments.topPerformers.map((student, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950/50">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-black text-xs flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{student.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-700 dark:text-slate-300">
                    {student.average.toFixed(1)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
