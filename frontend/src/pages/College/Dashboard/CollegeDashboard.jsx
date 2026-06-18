import { useEffect, useState } from "react";
import { Users, ShieldCheck, Briefcase, TrendingUp, CheckCircle, GraduationCap } from "lucide-react";
import { api } from "../../../api/axios";

function KPICard({ title, value, icon: Icon, colorClass }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4">
      <div className={`p-4 rounded-lg ${colorClass}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
      </div>
    </div>
  );
}

export default function CollegeDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await api.get("/college/dashboard");
        setMetrics(res.data);
      } catch (err) {
        setError("Failed to load dashboard metrics.");
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) return <div className="p-8 text-slate-500">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">College Dashboard</h1>
        <p className="text-slate-500 mt-2">Overview of student placement activities and verifications.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <KPICard 
          title="Total Students" 
          value={metrics.totalStudents} 
          icon={Users} 
          colorClass="bg-blue-500" 
        />
        <KPICard 
          title="Verified Students" 
          value={metrics.verifiedStudents} 
          icon={ShieldCheck} 
          colorClass="bg-emerald-500" 
        />
        <KPICard 
          title="Placement Rate" 
          value={`${metrics.placementRate}%`} 
          icon={TrendingUp} 
          colorClass="bg-indigo-500" 
        />
        <KPICard 
          title="Avg Readiness Score" 
          value={metrics.averageReadinessScore} 
          icon={GraduationCap} 
          colorClass="bg-orange-500" 
        />
        <KPICard 
          title="Active Applications" 
          value={metrics.activeApplications} 
          icon={Briefcase} 
          colorClass="bg-cyan-500" 
        />
        <KPICard 
          title="Assessment Participation" 
          value={`${metrics.assessmentParticipationRate}%`} 
          icon={CheckCircle} 
          colorClass="bg-violet-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Placement Breakdown</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <span className="text-slate-600 dark:text-slate-300">PlaceMux Placements</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{metrics.onPlatformPlacements}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <span className="text-slate-600 dark:text-slate-300">External Placements</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{metrics.offPlatformCount}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg border border-indigo-100 dark:border-indigo-800">
              <span className="text-indigo-800 dark:text-indigo-300 font-medium">Total Placements</span>
              <span className="font-bold text-indigo-900 dark:text-indigo-200">{metrics.totalPlacements}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
