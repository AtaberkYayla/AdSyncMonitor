const STATUS_CONFIG = {
  New: { className: "bg-sky-50 text-sky-700 ring-sky-600/20" },
  Completed: {
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  Invalid: { className: "bg-amber-50 text-amber-700 ring-amber-600/20" },
  Error: { className: "bg-rose-50 text-rose-700 ring-rose-600/20" },
};

export default function StatusBadge({ status }) {
  if (!status) return <span className="text-slate-400">—</span>;

  const config = STATUS_CONFIG[status] ?? {
    className: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      {status}
    </span>
  );
}
