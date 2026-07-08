/**
 * @param {{ count: number | undefined }} props
 */
export default function ResultCount({ count }) {
  if (count == null) return null;

  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-600">
      {count.toLocaleString("en-US")} Records
    </span>
  );
}
