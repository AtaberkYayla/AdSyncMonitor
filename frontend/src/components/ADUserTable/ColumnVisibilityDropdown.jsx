import { useEffect, useRef, useState } from "react";
import { TOGGLEABLE_COLUMNS } from "../../config/tableColumns";

/**
 * @param {{ hiddenColumns: string[], onToggleColumn: (key: string) => void, onSelectAllColumns?: () => void, onDeselectAllColumns?: () => void }} props
 */
export default function ColumnVisibilityDropdown({
  hiddenColumns,
  onToggleColumn,
  onSelectAllColumns = () => {},
  onDeselectAllColumns = () => {},
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hiddenSet = new Set(hiddenColumns);
  const hiddenCount = TOGGLEABLE_COLUMNS.filter((col) =>
    hiddenSet.has(col.key),
  ).length;
  const allSelected = hiddenCount === 0;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Columns
        {hiddenCount > 0 && (
          <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-xs font-semibold text-white">
            {hiddenCount}
          </span>
        )}
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          className="h-3.5 w-3.5 text-slate-400"
          aria-hidden="true"
        >
          <path
            d="M5.5 8L10 12.5L14.5 8"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
          <button
            type="button"
            onClick={allSelected ? onDeselectAllColumns : onSelectAllColumns}
            className="mb-1 w-full rounded-md px-2 py-1.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {allSelected ? "Deselect All" : "Select All"}
          </button>
          <div className="mb-1 border-t border-slate-200" />
          {TOGGLEABLE_COLUMNS.map((col) => (
            <label
              key={col.key}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={!hiddenSet.has(col.key)}
                onChange={() => onToggleColumn(col.key)}
                className="h-4 w-4 rounded border-slate-300"
              />
              {col.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

