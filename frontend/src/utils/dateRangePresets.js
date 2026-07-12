export const PRESETS = [
  { key: "1d", label: "Last 1 day", unit: "days", amount: 1 },
  { key: "1w", label: "Last 1 week", unit: "days", amount: 7 },
  { key: "1mo", label: "Last 1 month", unit: "months", amount: 1 },
  { key: "3mo", label: "Last 3 months", unit: "months", amount: 3 },
  { key: "6mo", label: "Last 6 months", unit: "months", amount: 6 },
  { key: "1y", label: "Last 1 year", unit: "months", amount: 12 },
  { key: "all", label: "All time", unit: "all" },
];

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function toIsoString(date) {
  return date ? date.toISOString() : null;
}

export function computeRange(preset) {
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
