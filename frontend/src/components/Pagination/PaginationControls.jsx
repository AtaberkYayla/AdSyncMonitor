import PrevNextButtons from "./PrevNextButtons";

/**
 @param {{ page: number, totalPages: number, onPageChange: (page: number) => void }} props
 */
export default function PaginationControls({ page, totalPages, onPageChange }) {
  const pageNumbers = getVisiblePageNumbers(page, totalPages);

  return (
    <nav
      className="flex items-center justify-end gap-4"
      aria-label="Pagination"
    >
      <div className="flex items-center gap-1">
        {pageNumbers.map((num, idx) =>
          num === "…" ? (
            <button
              key={`ellipsis-${idx}`}
              type="button"
              onClick={() => {
                const prev = pageNumbers[idx - 1];
                const next = pageNumbers[idx + 1];
                onPageChange(Math.floor((prev + next) / 2));
              }}
              aria-label="Jump to a page in between"
              className="px-1.5 text-slate-400 hover:text-slate-700"
            >
              …
            </button>
          ) : (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              aria-current={num === page ? "page" : undefined}
              className={`min-w-[2.25rem] rounded-md px-2.5 py-1.5 text-sm font-medium ${
                num === page
                  ? "bg-slate-800 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {num}
            </button>
          ),
        )}
      </div>

      <PrevNextButtons
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </nav>
  );
}

function getVisiblePageNumbers(current, total, windowSize = 3) {
  if (total <= windowSize + 2) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const half = Math.floor(windowSize / 2);
  let start = current - half;
  let end = current + half;

  if (start < 1) {
    start = 1;
    end = windowSize;
  }
  if (end > total) {
    end = total;
    start = total - windowSize + 1;
  }

  const result = [];

  if (start > 1) {
    result.push(1);
    if (start > 2) result.push("…");
  }

  for (let i = start; i <= end; i += 1) {
    result.push(i);
  }

  if (end < total) {
    if (end < total - 1) result.push("…");
    result.push(total);
  }

  return result;
}
