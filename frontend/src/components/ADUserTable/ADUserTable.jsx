import { BiSortAlt2 } from "react-icons/bi";
import { Fragment, useState } from "react";
import UserDetailDialog from "./UserDetailDialog";
import { renderCellValue } from "./renderCellValue";
import {
  ACTION_COLUMN_WIDTH_PX,
  DEFAULT_VISIBLE_TABLE_WIDTH,
  getVisibleColumns,
} from "../../config/tableColumns";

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
      <BiSortAlt2 size={20} />
    </svg>
  );
}

/** Eye icon opening the full detail dialog for a row. */
function EyeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="10"
        r="2.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const SORTABLE_COLUMN_KEYS = ["createTime", "name", "surName"];

/**
 * Splits a camelCase-ish header label ("MgrEmployeeNum") into its word
 * parts and joins them with <wbr /> so narrow columns wrap between whole
 * words ("Mgr" / "Employee" / "Num") first. The th's break-words class
 * stays as a fallback for single-word labels with no capital-letter
 * boundary (e.g. "Country") that are still too narrow to fit on one
 * line — without it that text overflows into the next header instead
 * of wrapping.
 */
function renderHeaderLabel(label) {
  return label.split(/(?=[A-Z])/).map((word, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {word}
    </Fragment>
  ));
}

/**
 * @param {{
 *   users: object[],
 *   hiddenColumns?: string[],
 *   sortField?: string,
 *   sortDirection?: 'asc' | 'desc',
 *   onToggleSort?: (fieldKey: string) => void
 * }} props
 */
export default function ADUserTable({
  users = [],
  hiddenColumns = [],
  sortField,
  sortDirection,
  onToggleSort,
}) {
  const [selectedUser, setSelectedUser] = useState(null);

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
        style={{
          minWidth: DEFAULT_VISIBLE_TABLE_WIDTH + ACTION_COLUMN_WIDTH_PX,
        }}
      >
        <thead className="bg-slate-50">
          <tr>
            <th
              scope="col"
              className="px-1.5 py-3"
              style={{ width: ACTION_COLUMN_WIDTH_PX }}
            >
              <span className="sr-only">Actions</span>
            </th>
            {visibleColumns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className="whitespace-normal break-words px-2 py-3 text-left font-bold text-slate-600"
                style={{ width: col.width || "auto" }}
              >
                {SORTABLE_COLUMN_KEYS.includes(col.key) ? (
                  <button
                    type="button"
                    onClick={() => onToggleSort?.(col.key)}
                    className="flex items-center gap-1 font-bold text-slate-600 hover:text-slate-900"
                  >
                    <span>{renderHeaderLabel(col.label)}</span>
                    <SortArrow
                      direction={
                        sortField === col.key ? sortDirection : undefined
                      }
                    />
                  </button>
                ) : (
                  renderHeaderLabel(col.label)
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
              <td className="px-1.5 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedUser(user)}
                  aria-label={`View details for ${user.name ?? "user"}`}
                  className="flex justify-center text-slate-400 hover:text-slate-600"
                >
                  <EyeIcon />
                </button>
              </td>
              {visibleColumns.map((col) => (
                <td
                  key={col.key}
                  className={`whitespace-normal break-words px-2 py-3 ${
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
      {selectedUser && (
        <UserDetailDialog
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}
