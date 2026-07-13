import { useEffect } from "react";
import { COLUMN_CONFIG } from "../../config/tableColumns";
import { renderCellValue } from "./renderCellValue";

// "id" isn't part of COLUMN_CONFIG (it's an internal PK, not a table
// column), but it's still a DB field so it belongs in the full detail view.
const DETAIL_FIELDS = [
  { key: "id", label: "Id", type: "text" },
  ...COLUMN_CONFIG,
];

/**
 * @param {{ user: object, onClose: () => void }} props
 */
export default function UserDetailDialog({ user, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 px-4 py-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-lg bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-800">
            {user.name} {user.surName}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="grid max-h-[70vh] grid-cols-2 gap-x-6 gap-y-4 overflow-y-auto px-6 py-5">
          {DETAIL_FIELDS.map((field) => (
            <div key={field.key}>
              <div className="text-sm font-bold uppercase tracking-wide text-slate-500">
                {field.label}
              </div>
              <div className="mt-1 text-sm font-normal text-slate-700">
                {renderCellValue(field, user)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
