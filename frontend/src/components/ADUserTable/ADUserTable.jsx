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

/**
  @param {{ users: object[] }} props
 */
export default function ADUserTable({ users = [] }) {
  const scrollRef = useRef(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return undefined;

    function updateScrollHint() {
      const { scrollWidth, clientWidth, scrollLeft } = node;
      setCanScrollRight(scrollWidth - clientWidth - scrollLeft > 1);
    }

    updateScrollHint();
    node.addEventListener("scroll", updateScrollHint, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollHint);
    resizeObserver.observe(node);

    return () => {
      node.removeEventListener("scroll", updateScrollHint);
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
          <thead className="sticky top-0 z-10 bg-slate-50">
            <tr>
              {COLUMNS.map((col) => (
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
                className="even:bg-slate-100 hover:bg-slate-200"
              >
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800">
                  {user.name ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.secondName ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.nameTercih ?? "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {user.surName ?? "—"}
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

      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 rounded-r-lg bg-gradient-to-l from-slate-900/10 to-transparent"
        />
      )}
    </div>
  );
}
