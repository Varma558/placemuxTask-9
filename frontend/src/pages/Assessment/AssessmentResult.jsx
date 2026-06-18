import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Award, CheckCircle2, ClipboardList, ShieldCheck, ShieldX, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { assessmentApi } from "../../api/assessmentApi";

function VerdictBadge({ verdict }) {
  if (!verdict) return null;
  const map = {
    CLEAN:          { icon: ShieldCheck, label: "Clean Integrity",          cls: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-250 dark:border-emerald-900/40" },
    REVIEW_REQUIRED:{ icon: ShieldX,    label: "Review Required", cls: "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-250 dark:border-amber-900/40" },
    SUSPICIOUS:     { icon: ShieldX,    label: "Suspicious Activity",      cls: "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-250 dark:border-red-900/40" },
  };
  const entry = map[verdict] || { icon: ShieldCheck, label: verdict, cls: "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800" };
  const Icon = entry.icon;
  return (
    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold ${entry.cls}`}>
      <Icon size={14} /> {entry.label}
    </span>
  );
}

export default function AssessmentResult() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);

  useEffect(() => {
    assessmentApi.session(sessionId).then(setSession);
  }, [sessionId]);

  const score = session?.score;

  const pct = score?.percentage || 0;
  const pctColor = pct >= 70 ? "text-emerald-550 dark:text-emerald-400" : pct >= 50 ? "text-amber-550 dark:text-amber-400" : "text-red-500";
  const strokeColor = pct >= 70 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  const circumference = 2 * Math.PI * 52;
  const dashoffset = circumference * (1 - pct / 100);

  return (
    <div className="space-y-7 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Assessment Completed</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your adaptive assessment scores have been verified and saved to your skill registry.</p>
      </div>

      {/* Score hero */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-850 rounded-3xl p-8 flex flex-col items-center gap-6 shadow-sm"
      >
        {/* Circular progress */}
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth={8} />
            <circle
              cx="60" cy="60" r="52" fill="none"
              stroke={strokeColor} strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashoffset}
              style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-black ${pctColor}`}>{Math.round(pct)}%</span>
            <span className="text-[10px] uppercase font-bold text-slate-400 mt-0.5 tracking-wider">Overall score</span>
          </div>
        </div>

        <div className="text-center space-y-3">
          <p className="text-xl font-bold text-slate-900 dark:text-white">
            {pct >= 70 ? "Superb performance! 🎉" : pct >= 50 ? "Solid result!" : "Keep practicing!"}
          </p>
          <div>
            <VerdictBadge verdict={score?.integrityVerdict} />
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Correct Answers",   value: score?.correctAnswers || 0, icon: CheckCircle2, cls: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/20" },
          { label: "Wrong Answers",     value: score?.wrongAnswers   || 0, icon: XCircle,     cls: "text-red-500",     bg: "bg-red-50 dark:bg-red-950/20" },
          { label: "Total Questions",   value: score?.totalQuestions || 0, icon: ClipboardList, cls: "text-slate-500", bg: "bg-slate-50 dark:bg-slate-900/60" },
          { label: "Verification",  value: score?.verified ? "Verified" : "Pending", icon: Award, cls: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/20" },
        ].map(({ label, value, icon: Icon, cls, bg }) => (
          <div key={label} className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4.5 flex flex-col items-start gap-3 shadow-sm">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon size={18} className={cls} />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase mt-2 tracking-wider">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Assessment Summary */}
      {session?.responses && session.responses.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6">Question Breakdown</h2>
          <div className="space-y-4">
            {session.responses.map((response, idx) => (
              <div 
                key={response.id} 
                className={`p-5 rounded-2xl border ${
                  response.isCorrect 
                    ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40" 
                    : "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    response.isCorrect ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                  }`}>
                    {response.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                      <span className="text-slate-400 mr-2">{idx + 1}.</span> 
                      {response.question.questionText}
                    </p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Your Answer</p>
                        <p className={`text-sm font-semibold ${
                          response.isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                        }`}>
                          {response.question[`option${response.selectedAnswer}`]}
                        </p>
                      </div>
                      {!response.isCorrect && (
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                          <p className="text-[10px] uppercase font-bold text-emerald-600 mb-1">Correct Answer</p>
                          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                            {response.question[`option${response.question.correctAnswer}`]}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 flex-wrap pt-4">
        <Link
          to="/passport"
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold px-6 py-3 rounded-2xl text-sm transition-all shadow-md shadow-emerald-500/10"
        >
          <Award size={15} /> View Skill Passport
        </Link>
        <Link
          to="/assessments"
          className="flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 active:scale-95 text-slate-700 dark:text-slate-300 font-semibold px-6 py-3 rounded-2xl text-sm transition-all"
        >
          Back to Assessments
        </Link>
      </div>
    </div>
  );
}
