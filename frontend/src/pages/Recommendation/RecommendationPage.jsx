import { useEffect, useState } from "react";
import { BriefcaseBusiness, RefreshCcw, Sparkles } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import PageHeader from "../../components/common/PageHeader";
import { dashboardApi } from "../../api/dashboardApi";
import { api } from "../../api/axios";

function MatchRing({ pct }) {
  const c = pct >= 70 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#f87171";
  const r = 22;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative w-14 h-14 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="4" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-black text-slate-700 dark:text-slate-350">{pct}%</span>
      </div>
    </div>
  );
}

export default function RecommendationPage() {
  const [items, setItems] = useState([]);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { 
    dashboardApi.recommendations().then(setItems); 
  }, []);

  const generate = async () => {
    setGenerating(true);
    try {
      await api.post("/recommendation/generate");
      const fresh = await dashboardApi.recommendations();
      setItems(fresh);
      toast.success("Job match recommendations refreshed!");
    } catch {
      toast.error("Failed to generate recommendations. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Recommendations"
        subtitle="Role matches computed from your verified Skill Passport."
        action={
          <button
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-md active:scale-[0.98]"
            onClick={generate}
            disabled={generating}
          >
            {generating ? <RefreshCcw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {generating ? "Computing matches…" : "Recompute Matches"}
          </button>
        }
      />

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
          <BriefcaseBusiness size={36} className="mx-auto text-slate-350 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-bold">No recommendations yet.</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Complete an assessment and click Recompute Matches to evaluate placements.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items
            .slice()
            .sort((a, b) => b.matchScore - a.matchScore)
            .map((item, index) => {
              const pct = Math.round(item.matchScore);
              const isStrong = pct >= 70;
              return (
                <motion.article 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  key={item.id} 
                  className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-805 hover:border-emerald-500/20 dark:hover:border-emerald-500/10 shadow-sm hover:shadow-md transition-all p-5 flex gap-4 rounded-3xl"
                >
                  <MatchRing pct={pct} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">{item.role.roleName}</h2>
                      {isStrong && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200/20">Strong match</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{item.role.description}</p>
                    {item.role.requiredSkills && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {(Array.isArray(item.role.requiredSkills) ? item.role.requiredSkills : Object.keys(item.role.requiredSkills)).map((skill) => (
                          <span key={skill} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2.5 py-0.5 rounded-lg">{skill}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
        </div>
      )}
    </div>
  );
}
