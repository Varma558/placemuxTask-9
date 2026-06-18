import { useEffect, useState } from "react";
import { companyApi } from "../../../api/companyApi";
import { toast } from "react-toastify";
import { Briefcase, Users, FileCheck, CheckCircle, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export default function CompanyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyApi.getDashboard()
      .then(setData)
      .catch(() => toast.error("Failed to load dashboard metrics"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!data) return null;

  const { metrics, funnel, recentApplications, recentJobs } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Recruitment Overview</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">Track your active jobs, candidate pipeline, and hiring velocity.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Briefcase size={20} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{metrics.activeJobs}</p>
            <p className="text-sm font-bold text-slate-500 mt-1">Active Jobs</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
              <Users size={20} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{metrics.totalApplications}</p>
            <p className="text-sm font-bold text-slate-500 mt-1">Total Applicants</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl">
              <FileCheck size={20} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{(metrics?.SHORTLISTED || 0) + (metrics?.INTERVIEWING || 0)}</p>
            <p className="text-sm font-bold text-slate-500 mt-1">In Pipeline</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900 dark:text-white">{metrics?.SELECTED || 0}</p>
            <p className="text-sm font-bold text-slate-500 mt-1">Hires Made</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Funnel Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white mb-6">Hiring Funnel</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer>
              <BarChart data={funnel} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white mb-6">Recent Postings</h3>
          <div className="space-y-4">
            {recentJobs.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No jobs posted yet.</p>
            ) : (
              recentJobs.map(job => (
                <div key={job.id} className="flex justify-between items-center p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{job.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{new Date(job.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase
                    ${job.status === 'OPEN' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}
                  `}>
                    {job.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white mb-6">Recent Applications</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wider font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="pb-4">Candidate</th>
                <th className="pb-4">Position</th>
                <th className="pb-4">Status</th>
                <th className="pb-4 text-right">Applied On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {recentApplications.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-slate-500">No applications received yet.</td>
                </tr>
              ) : (
                recentApplications.map(app => (
                  <tr key={app.id} className="group">
                    <td className="py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{app.user.name}</p>
                      <p className="text-xs text-slate-500">{app.user.email}</p>
                    </td>
                    <td className="py-4 font-medium text-slate-700 dark:text-slate-300">
                      {app.job.title}
                    </td>
                    <td className="py-4">
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold uppercase tracking-wider">
                        {app.status}
                      </span>
                    </td>
                    <td className="py-4 text-right text-xs text-slate-500">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
