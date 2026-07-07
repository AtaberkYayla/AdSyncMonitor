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
    const date = field === "from" ? startOfDay(rawValue) : endOfDay(rawValue);
    onChange({ ...value, [field]: toIsoString(date) });
  }

  return (
    <div className="date-range-filter">
      <div className="date-range-filter__presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            className={activePreset === preset.key ? "active" : ""}
            onClick={() => applyPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="date-range-filter__custom">
        <label>
          From
          <input
            type="date"
            value={toDateInputValue(value?.from)}
            onChange={(e) => handleCustomChange("from", e.target.value)}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={toDateInputValue(value?.to)}
            onChange={(e) => handleCustomChange("to", e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
