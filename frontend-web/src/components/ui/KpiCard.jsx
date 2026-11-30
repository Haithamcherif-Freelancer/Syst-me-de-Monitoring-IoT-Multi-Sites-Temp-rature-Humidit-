export default function KpiCard({ label, value, subtext, icon: Icon }) {
  return (
    <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 shadow-sm hover:border-yellow-400/70 dark:hover:border-yellow-400/50 transition-all duration-200 flex items-start justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          {value}
        </p>
        {subtext && <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{subtext}</p>}
      </div>
      {Icon && (
        <div className="p-2.5 rounded-xl bg-yellow-100 text-yellow-700 dark:bg-yellow-400/15 dark:text-yellow-400">
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
