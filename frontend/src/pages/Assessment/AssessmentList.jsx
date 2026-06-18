import { Clock, HelpCircle, PlayCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import PageHeader from "../../components/common/PageHeader";
import { assessmentApi } from "../../api/assessmentApi";

const difficultyColors = { 
  EASY: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400", 
  MEDIUM: "bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400", 
  HARD: "bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400" 
};

export default function AssessmentList() {
  const [assessments, setAssessments] = useState([]);
  const [starting, setStarting] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    assessmentApi.list()
      .then((res) => {
        setAssessments(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const start = async (id) => {
    setStarting(id);
    try {
      const session = await assessmentApi.start(id);
      toast.info("Initiating secure assessment runner...");
      navigate(`/assessments/${session.id}/run`);
    } catch {
      toast.error("Unable to start assessment. Please try again.");
      setStarting(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <PageHeader
          title="Assessments"
          subtitle="Adaptive tests that adjust to your skill level in real-time."
        />
        <div className="grid gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-slate-200 dark:bg-slate-800/40 h-32 rounded-2xl border border-slate-200 dark:border-slate-850"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessments"
        subtitle="Adaptive tests that adjust to your skill level in real-time."
      />

      {assessments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
          <HelpCircle size={36} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-bold">No assessments available.</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Check back later or contact support.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {assessments.map((assessment, index) => (
            <motion.article
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.1 }}
              key={assessment.id}
              className="bg-white dark:bg-slate-900/40 rounded-3xl border border-slate-200 dark:border-slate-805 hover:border-emerald-500/20 dark:hover:border-emerald-500/10 shadow-sm hover:shadow-md transition-all p-6"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${assessment.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400" : "bg-slate-100 text-slate-600"}`}>
                      {assessment.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-snug">{assessment.title}</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">{assessment.description}</p>
                  
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} className="text-slate-400 dark:text-slate-500" /> {assessment.durationMinutes} min
                    </span>
                    <span className="text-slate-350 dark:text-slate-700">•</span>
                    <span className="flex items-center gap-1.5">
                      <HelpCircle size={14} className="text-slate-400 dark:text-slate-500" /> {assessment.totalQuestions} questions
                    </span>
                    <span className="text-slate-350 dark:text-slate-700">•</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">Adaptive Testing</span>
                  </div>
                </div>
                
                <button
                  className="shrink-0 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-2xl text-sm transition-all shadow-md shadow-emerald-500/10 active:scale-[0.98]"
                  onClick={() => start(assessment.id)}
                  disabled={starting === assessment.id}
                >
                  {starting === assessment.id ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : <PlayCircle size={16} />}
                  {starting === assessment.id ? "Launching runner…" : "Start assessment"}
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
