import { useState } from "react";

const PRESETS = [
  { key: "1d", label: "Last 1 day", unit: "days", amount: 1 },
  { key: "1w", label: "Last 1 week", unit: "days", amount: 7 },
  { key: "1mo", label: "Last 1 month", unit: "months", amount: 1 },
  { key: "3mo", label: "Last 3 months", unit: "months", amount: 3 },
  { key: "6mo", label: "Last 6 months", unit: "months", amount: 6 },
  { key: "1y", label: "Last 1 year", unit: "months", amount: 12 },
  { key: "all", label: "All time", unit: "all" },
];

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function toIsoString(date) {
  return date ? date.toISOString() : null;
}

function toDateInputValue(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function computeRange(preset) {
  if (preset.unit === "all") {
    return { from: null, to: null };
  }

  const to = endOfDay(new Date());
  const from = startOfDay(new Date());

  if (preset.unit === "days") {
    from.setDate(from.getDate() - preset.amount);
  } else if (preset.unit === "months") {
    from.setMonth(from.getMonth() - preset.amount);
  }

  return { from: toIsoString(from), to: toIsoString(to) };
}

function findMatchingPresetKey(value) {
  if (!value?.from && !value?.to) return "all";

  for (const preset of PRESETS) {
    if (preset.unit === "all") continue;
    const range = computeRange(preset);
    if (range.from === value.from && range.to === value.to) {
      return preset.key;
    }
  }

  return null;
}

/**
 * @param {Object} props
 * @param {Object} props.value - current { from, to } range
 * @param {(range: Object) => void} props.onChange - called whenever range changes (preset or custom)
 * @param {(range: Object) => void} [props.onPresetSelect] - called only when a preset button is clicked, with the fresh range (bypasses stale state)
 */
export default function DateRangeFilter({ value, onChange, onPresetSelect }) {
  const [activePreset, setActivePreset] = useState(() =>
    findMatchingPresetKey(value),
  );

  function applyPreset(preset) {
    setActivePreset(preset.key);
    const range = computeRange(preset);
    onChange(range);
    if (onPresetSelect) onPresetSelect(range);
  }

  function handleCustomChange(field, rawValue) {
    setActivePreset(null);

    if (!rawValue) {
      onChange({ ...value, [field]: null });
      return;
    }

    if (field === "from") {
      const newFrom = startOfDay(rawValue);
      let newTo = value?.to ? new Date(value.to) : null;
      if (newTo && newFrom > newTo) {
        // keep the range valid: push "to" up to match the new "from"
        newTo = endOfDay(rawValue);
      }
      onChange({
        from: toIsoString(newFrom),
        to: newTo ? toIsoString(newTo) : (value?.to ?? null),
      });
      return;
    }

    // field === "to"
    const newTo = endOfDay(rawValue);
    let newFrom = value?.from ? new Date(value.from) : null;
    if (newFrom && newFrom > newTo) {
      // keep the range valid: pull "from" back to match the new "to"
      newFrom = startOfDay(rawValue);
    }
    onChange({
      from: newFrom ? toIsoString(newFrom) : (value?.from ?? null),
      to: toIsoString(newTo),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-full border border-slate-300 bg-white px-2 py-1.5">
      <div className="flex flex-wrap items-center gap-1">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => applyPreset(preset)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              activePreset === preset.key
                ? "bg-slate-800 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 border-l border-slate-200 pl-2">
        <input
          type="date"
          aria-label="From date"
          value={toDateInputValue(value?.from)}
          max={toDateInputValue(value?.to) || undefined}
          onChange={(e) => handleCustomChange("from", e.target.value)}
          className="rounded-md border border-slate-200 px-1.5 py-1 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
        <span className="text-xs text-slate-400">–</span>
        <input
          type="date"
          aria-label="To date"
          value={toDateInputValue(value?.to)}
          min={toDateInputValue(value?.from) || undefined}
          onChange={(e) => handleCustomChange("to", e.target.value)}
          className="rounded-md border border-slate-200 px-1.5 py-1 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400"
        />
      </div>
    </div>
  );
}
