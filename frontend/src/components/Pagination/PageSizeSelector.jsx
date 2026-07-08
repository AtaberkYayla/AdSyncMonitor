const PAGE_SIZE_OPTIONS = [10, 25, 30, 50, 100];

/**
 * @param {{ pageSize: number, onPageSizeChange: (size: number) => void }} props
 */
export default function PageSizeSelector({ pageSize, onPageSizeChange }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-500">
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
      >
        {PAGE_SIZE_OPTIONS.map((size) => (
          <option key={size} value={size}>
            {size} items
          </option>
        ))}
      </select>
    </label>
  );
}
