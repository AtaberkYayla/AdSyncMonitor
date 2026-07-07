/**
 @param {{ page: number, totalPages: number, onPageChange: (page: number) => void }} props
 */
export default function PaginationControls({ page, totalPages, onPageChange }) {
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;
  const pageNumbers = getVisiblePageNumbers(page, totalPages);

  return (
    <nav
      className="flex items-center justify-between gap-2"
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={!canGoPrev}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Önceki
      </button>

      <div className="flex items-center gap-1">
        {pageNumbers.map((num, idx) =>
          num === "…" ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-slate-400">
              …
            </span>
          ) : (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              aria-current={num === page ? "page" : undefined}
              className={`min-w-[2rem] rounded-md px-2 py-1.5 text-sm font-medium ${
                num === page
                  ? "bg-slate-800 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {num}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={!canGoNext}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Sonraki
      </button>
    </nav>
  );
}

function getVisiblePageNumbers(current, total, delta = 1) {
  const range = [];
  for (let i = 1; i <= total; i += 1) {
    if (
      i === 1 ||
      i === total ||
      (i >= current - delta && i <= current + delta)
    ) {
      range.push(i);
    }
  }

  const withDots = [];
  let last;
  for (const i of range) {
    if (last !== undefined) {
      if (i - last === 2) withDots.push(last + 1);
      else if (i - last > 2) withDots.push("…");
    }
    withDots.push(i);
    last = i;
  }

  return withDots;
}
