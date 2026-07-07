const ACTION_TYPE_CONFIG = {
  I: {
    label: "INSERT",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  D: {
    label: "DELETE",
    className: "bg-rose-50 text-rose-700 ring-rose-600/20",
  },
  M: {
    label: "MODIFY",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
  },
};

export default function ActionTypeBadge({ actionType }) {
  const config = ACTION_TYPE_CONFIG[actionType] ?? {
    label: actionType || "Unknown",
    className: "bg-slate-100 text-slate-600 ring-slate-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      {config.label}
    </span>
  );
}
