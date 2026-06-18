export default function StatTile({ label, value, sublabel, tone = "mint", icon: Icon }) {
  const styles = {
    mint:  { card: "bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80", icon: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400", val: "text-slate-900 dark:text-white" },
    amber: { card: "bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80", icon: "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400", val: "text-slate-900 dark:text-white" },
    coral: { card: "bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80", icon: "bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400", val: "text-slate-900 dark:text-white" },
    blue:  { card: "bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80", icon: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400", val: "text-slate-900 dark:text-white" },
  };
  const s = styles[tone] || styles.mint;

  return (
    <div className={`rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${s.card}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">{label}</p>
          <p className={`text-3xl font-extrabold tracking-tight ${s.val}`}>{value}</p>
          {sublabel && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">{sublabel}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.icon}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
