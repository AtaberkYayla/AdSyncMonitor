import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../utils/formatDate";
import ActionTypeBadge from "./ActionTypeBadge";
import StatusBadge from "./StatusBadge";
import { COLUMN_CONFIG } from "../../config/tableColumns";

function renderCellValue(col, user) {
  const value = user[col.key];

  switch (col.type) {
    case "date":
      return formatDate(value);
    case "status":
      return <StatusBadge status={value} />;
    case "actionType":
      return <ActionTypeBadge actionType={value} />;
    default:
      return value ?? "—";
  }
}

/**
 * @param {{ users: object[], hiddenColumns?: string[] }} props
 */
export default function ADUserTable({ users = [], hiddenColumns = [] }) {
  const scrollRef = useRef(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return undefined;

    function updateScrollHints() {
      const { scrollWidth, clientWidth, scrollLeft } = node;
      // Small tolerance to avoid flicker from sub-pixel rounding.
      setCanScrollRight(scrollWidth - clientWidth - scrollLeft > 1);
      setCanScrollLeft(scrollLeft > 1);
    }

    updateScrollHints();
    node.addEventListener("scroll", updateScrollHints, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollHints);
    resizeObserver.observe(node);

    return () => {
      node.removeEventListener("scroll", updateScrollHints);
      resizeObserver.disconnect();
    };
  }, [users]);

  const hiddenSet = new Set(hiddenColumns);
  const visibleColumns = COLUMN_CONFIG.filter(
    (col) => !col.alwaysHidden && !hiddenSet.has(col.key),
  );

  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-10 text-center text-sm text-slate-500">
        No records match these filters.
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        className="overflow-x-auto overflow-y-visible rounded-lg border border-slate-200"
      >
        <table className="min-w-[1200px] divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {visibleColumns.map((col) => {
                const isNameSurname = col.key === "Name" || col.key === "SurName";
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`whitespace-normal break-words px-4 py-3 text-left font-medium ${
                      isNameSurname ? "text-slate-900" : "text-slate-600"
                    }`}
                    style={{ width: col.width || "auto" }}
                  >
                    {col.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {users.map((user) => (
              <tr
                key={user.id}
                className="group even:bg-slate-100 hover:bg-slate-200"
              >
                {visibleColumns.map((col) => {
                  const isNameSurname = col.key === "Name" || col.key === "SurName";
                  return (
                    <td
                      key={col.key}
                      className={`whitespace-normal break-words px-4 py-3 ${
                        isNameSurname
                          ? "font-semibold text-slate-800"
                          : col.emphasize
                            ? "font-semibold text-slate-800"
                            : col.muted
                              ? "text-slate-500"
                              : "text-slate-600"
                      }`}
                    >
                      {renderCellValue(col, user)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 rounded-l-lg bg-gradient-to-r from-slate-900/10 to-transparent"
        />
      )}

      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 rounded-r-lg bg-gradient-to-l from-slate-900/10 to-transparent"
        />
      )}
    </div>
  );
}
