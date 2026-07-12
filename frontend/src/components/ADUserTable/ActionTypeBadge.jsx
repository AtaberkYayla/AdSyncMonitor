import { ACTION_TYPE_CONFIG } from "../../config/actionTypeConfig";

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
