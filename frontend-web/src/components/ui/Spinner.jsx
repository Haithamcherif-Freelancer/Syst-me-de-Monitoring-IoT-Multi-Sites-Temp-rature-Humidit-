export default function Spinner({ className = 'w-6 h-6' }) {
  return (
    <div className="flex items-center justify-center p-6">
      <div
        className={`${className} animate-spin rounded-full border-2 border-neutral-200 border-t-yellow-600`}
        role="status"
        aria-label="Chargement"
      />
    </div>
  );
}
