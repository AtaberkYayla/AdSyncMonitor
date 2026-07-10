import { useEffect, useRef, useState } from "react";
import { formatDate } from "../../utils/formatDate";
import ActionTypeBadge from "./ActionTypeBadge";
import StatusBadge from "./StatusBadge";

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "secondName", label: "Second Name" },
  { key: "nameTercih", label: "Preferred Name" },
  { key: "surName", label: "Surname" },
  { key: "secondSurName", label: "Second Surname" },
  { key: "surNameTercih", label: "Preferred Surname" },
  { key: "city", label: "City" },
  { key: "office", label: "Office" },
  { key: "company", label: "Company" },
  { key: "department", label: "Department" },
  { key: "state", label: "State" },
  { key: "title", label: "Title" },
  { key: "mobilePhone", label: "Mobile Phone" },
  { key: "employeeNumber", label: "Employee Number" },
  { key: "managerEmployeeNumber", label: "Manager Employee Number" },
  { key: "country", label: "Country" },
  { key: "manager", label: "Manager" },
  { key: "createTime", label: "Created" },
  { key: "updateTime", label: "Updated" },
  { key: "status", label: "Status" },
  { key: "actionType", label: "Action Type" },
  { key: "displayName", label: "Display Name" },
  { key: "referenceGuid", label: "Reference GUID" },
  { key: "termDate", label: "Term Date" },
];

// Name and Surname are frozen (sticky left) while the rest of the table
// scrolls horizontally underneath them. Both share a fixed width so the
// second column's left-offset lines up exactly after the first.

/**
 * Renders a list of ADUserDto rows. Loading/error states are handled by
 * the parent page (M4 scope) — this component only knows how to render
 * whatever rows it's given, plus a basic empty state.
 *
 * Scroll behavior: this component owns its own horizontal overflow. The
 * page around it never scrolls horizontally — only the grid inside this
 * bordered box does, so the filter bar / header above stay fixed while
 * columns scroll. There is no vertical scroll inside the table (page size
 * controls row count), so the header is a normal (non-sticky) row — but
 * the Name/Surname columns stay pinned to the left while scrolling
 * horizontally. Left/right edge shadows hint that more columns are
 * scrollable in that direction.
 * @param {{ users: object[] }} props
 */
export default function ADUserTable({ users = [] }) {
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
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-slate-600"
              >
                Name
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 text-slate-600"
              >
                Surname
              </th>
              {COLUMNS.filter(
                (col) => col.key !== "name" && col.key !== "surName",
              ).map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-left font-medium text-slate-600"
                >
                  {col.label}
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
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.name ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.surName ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.secondName ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.nameTercih ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.secondSurName ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.surNameTercih ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.city ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.office ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.company ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.department ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.state ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.title ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.mobilePhone ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.employeeNumber ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.managerEmployeeNumber ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.country ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.manager ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatDate(user.createTime)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatDate(user.updateTime)}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={user.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <ActionTypeBadge actionType={user.actionType} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.displayName ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.referenceGuid ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.termDate ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canScrollLeft && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-slate-900/10 to-transparent"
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
