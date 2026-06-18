import { useEffect, useState } from "react";
import { Users, Building2, GraduationCap, ClipboardList, TrendingUp, CheckCircle2, Award } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { adminApi } from "../../../api/adminApi";

function KpiCard({ title, value, subtext, icon: Icon, color = "indigo" }) {
  const colorMap = {
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30",
    sky: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/30"
  };

  return (
    <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <p className="text-3xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
        {subtext && <p className="text-xs font-semibold text-slate-400 mt-2">{subtext}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(true);

  useEffect(() => {
    adminApi.getDashboardStats()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));

    adminApi.getActiveSessions({ limit: 10 })
      .then(res => setActiveSessions(res.sessions || []))
      .catch(console.error)
      .finally(() => setLoadingSessions(false));
  }, []);

  if (loading) {
    return <div className="animate-pulse space-y-6">
      <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />)}
      </div>
      <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
    </div>;
  }

  const { kpis, activityChart } = data || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Platform Overview</h1>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Real-time telemetry and aggregate statistics across all portals.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard title="Total Students" value={kpis?.totalStudents || 0} subtext="Registered candidates" icon={Users} color="indigo" />
        <KpiCard title="Active Companies" value={kpis?.totalCompanies || 0} subtext="Partnered recruiters" icon={Building2} color="sky" />
        <KpiCard title="Registered Colleges" value={kpis?.totalColleges || 0} subtext="Institution portals" icon={GraduationCap} color="amber" />
        <KpiCard title="Pass Rate" value={`${kpis?.passRate || 0}%`} subtext="Verified assessment score" icon={Award} color="emerald" />
        <KpiCard title="Active Users" value={kpis?.activeUsers || 0} subtext="Currently online" icon={TrendingUp} color="sky" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-500" /> Assessment Activity
            </h2>
          </div>
          <div className="flex-1">
            {activityChart && activityChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityChart} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="activityColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#0f172a", border: "none", borderRadius: "10px", color: "#fff", fontSize: "12px" }}
                  />
                  <Area type="monotone" dataKey="count" name="Sessions" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#activityColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-slate-400 text-sm">No activity data available</div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <ClipboardList size={18} className="text-emerald-500" /> Platform Totals
          </h2>
          <div className="space-y-4 flex-1">
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Users</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{kpis?.totalUsers || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Assessments</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{kpis?.totalAssessments || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Sessions</span>
              <span className="text-lg font-black text-slate-900 dark:text-white">{kpis?.totalSessions || 0}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm mt-6">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <CheckCircle2 size={18} className="text-sky-500" /> Active Users Online
        </h2>
        
        {loadingSessions ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
          </div>
        ) : activeSessions.length === 0 ? (
          <div className="text-center p-8 text-slate-400 font-medium">No users currently online.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">User</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Role</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Last Active</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">IP Address</th>
                </tr>
              </thead>
              <tbody>
                {activeSessions.map((session) => (
                  <tr key={session.id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white">{session.user.name}</span>
                        <span className="text-xs text-slate-500">{session.user.email}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-[10px] font-black tracking-wider">
                        {session.user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(session.lastActivityAt).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-500">
                      {session.ipAddress || "Unknown"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
