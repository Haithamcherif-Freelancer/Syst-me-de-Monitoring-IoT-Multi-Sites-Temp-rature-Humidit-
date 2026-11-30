export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="text-center py-14 px-4 bg-white dark:bg-neutral-900 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700">
      {Icon && <Icon className="w-10 h-10 text-neutral-400 dark:text-neutral-500 mx-auto mb-3" />}
      <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{title}</h3>
      {description && <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{description}</p>}
    </div>
  );
}
