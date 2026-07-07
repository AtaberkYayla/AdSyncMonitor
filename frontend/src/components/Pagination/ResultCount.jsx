/**
  @param {{ count: number | undefined }} props
 */
export default function ResultCount({ count }) {
  if (count == null) return null;

  return (
    <p className="text-sm text-slate-500">
      <span className="font-semibold text-slate-700">
        {count.toLocaleString("tr-TR")}
      </span>{" "}
      records found
    </p>
  );
}
