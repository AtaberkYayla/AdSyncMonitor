import { formatDate } from "../../utils/formatDate";
import ActionTypeBadge from "./ActionTypeBadge";
import StatusBadge from "./StatusBadge";
import {
  DEFAULT_VISIBLE_TABLE_WIDTH,
  getVisibleColumns,
} from "../../config/tableColumns";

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

/** Small chevron that flips to indicate asc/desc; dim/neutral when this column isn't the active sort. */
function SortArrow({ direction }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 20 20"
      fill="none"
      className={`h-3 w-3 shrink-0 transition-transform ${
        direction === "asc" ? "rotate-180" : ""
      } ${direction ? "text-slate-800" : "text-slate-300"}`}
      aria-hidden="true"
    >
      <path
        d="M5 8L10 13L15 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * @param {{
 *   users: object[],
 *   hiddenColumns?: string[],
 *   createTimeSortDirection?: 'asc' | 'desc',
 *   onToggleCreateTimeSort?: () => void
 * }} props
 */
export default function ADUserTable({
  users = [],
  hiddenColumns = [],
  createTimeSortDirection,
  onToggleCreateTimeSort,
}) {
  // Revealed toggleable columns always land at the far right, after every
  // base column (e.g. SecondName appears after TermDate, not next to
  // Name), regardless of where they sit in the DB column order.
  const visibleColumns = getVisibleColumns(hiddenColumns);

  if (users.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-10 text-center text-sm text-slate-500">
        No records match these filters.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto overflow-y-visible rounded-lg border border-slate-200">
      <table
        className="w-full table-fixed divide-y divide-slate-200 text-sm"
        style={{ minWidth: DEFAULT_VISIBLE_TABLE_WIDTH }}
      >
        <thead className="bg-slate-50">
          <tr>
            {visibleColumns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className="whitespace-normal break-words px-4 py-3 text-left font-bold text-slate-600"
                style={{ width: col.width || "auto" }}
              >
                {col.key === "createTime" ? (
                  <button
                    type="button"
                    onClick={onToggleCreateTimeSort}
                    className="flex items-center gap-1 font-bold text-slate-600 hover:text-slate-900"
                  >
                    {col.label}
                    <SortArrow direction={createTimeSortDirection} />
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {users.map((user) => (
            <tr
              key={user.id}
              className="group even:bg-slate-100 hover:bg-slate-200"
            >
              {visibleColumns.map((col) => (
                <td
                  key={col.key}
                  className={`whitespace-normal break-words px-4 py-3 ${
                    col.muted ? "text-slate-500" : "text-slate-600"
                  }`}
                >
                  {renderCellValue(col, user)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
