import PrevNextButtons from "./PrevNextButtons";

/**
 * @param {{ page: number, totalPages: number, onPageChange: (page: number) => void }} props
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
            <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-400">
              …
            </span>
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
