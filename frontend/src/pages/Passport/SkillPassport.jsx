import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IdCard, Zap, ShieldCheck } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { dashboardApi } from "../../api/dashboardApi";

function scoreColor(score) {
  if (score >= 80) return { bar: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", badge: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30" };
  if (score >= 60) return { bar: "bg-blue-500",   text: "text-blue-600 dark:text-blue-400",   badge: "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30" };
  return             { bar: "bg-amber-505",       text: "text-amber-600 dark:text-amber-400",   badge: "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30" };
}

export default function SkillPassport() {
  const [skills, setSkills] = useState([]);
  
  useEffect(() => { 
    dashboardApi.passport().then(setSkills); 
  }, []);

  const strongSkills = skills.filter((s) => s.score >= 70).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Passport"
        subtitle="Your verified, skill-wise performance from all submitted assessments."
      />

      {skills.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
          <IdCard size={36} className="mx-auto text-slate-350 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-bold">No skills recorded yet.</p>
          <p className="text-slate-450 dark:text-slate-500 text-sm mt-1">Complete an assessment to verify skills and populate your passport.</p>
        </div>
      ) : (
        <>
          {/* Summary banner */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 text-white flex items-center justify-between shadow border border-slate-800/20">
            <div>
              <p className="text-xs text-emerald-450 dark:text-emerald-400 font-bold uppercase tracking-wider">Verified Skills</p>
              <p className="text-4xl font-black mt-1">{skills.length}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-emerald-455 dark:text-emerald-400 font-bold uppercase tracking-wider">Strong Skills (≥70%)</p>
              <p className="text-4xl font-black mt-1">{strongSkills}</p>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 hidden sm:block shrink-0">
              <Zap size={24} className="text-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Skill cards list */}
          <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden divide-y divide-slate-100 dark:divide-slate-850">
            {skills
              .slice()
              .sort((a, b) => b.score - a.score)
              .map((skill, index) => {
                const { bar, text, badge } = scoreColor(skill.score);
                const pct = Math.round(skill.score);
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    key={skill.id} 
                    className="px-5 py-4.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-sm font-bold text-slate-850 dark:text-slate-200 truncate">{skill.skillName}</span>
                        <ShieldCheck size={14} className="text-emerald-500 shrink-0" title="Verified Credential" />
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${badge}`}>
                          {pct >= 80 ? "Expert" : pct >= 60 ? "Proficient" : "Learning"}
                        </span>
                      </div>
                      <span className={`text-sm font-black ${text}`}>{pct}%</span>
                    </div>
                    
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full rounded-full ${bar}`}
                      />
                    </div>
                  </motion.div>
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}
