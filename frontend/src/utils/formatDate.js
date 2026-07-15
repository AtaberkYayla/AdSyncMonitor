/**
 @param {string | null | undefined} isoString
 */
export function formatDate(isoString) {
  if (!isoString) return "undefined";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "undefined";

  const formatted = new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return formatted.replace(/\./g, "-");
}
