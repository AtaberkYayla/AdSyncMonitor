const ACTION_TYPE_LABELS = {
  I: "Insert",
  D: "Delete",
  M: "Modify",
};

const ACTION_TYPE_COLORS = {
  I: "#16a34a", // green
  D: "#dc2626", // red
  M: "#2563eb", // blue
};

function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  return date.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatName(name) {
  return name && name !== "undefined" ? name : "—";
}

/**
 * Temporary results table. Will be replaced by Can's ADUserTable
 * (display/pagination axis) once it's ready — this exists only so
 * filter testing has a readable output in the meantime.
 */
export default function ResultsPreviewTable({ items }) {
  if (!items || items.length === 0) {
    return <p className="results-preview__empty">No records match the current filters.</p>;
  }

  return (
    <table className="results-preview">
      <thead>
        <tr>
          <th>Name</th>
          <th>SurName</th>
          <th>Employee No</th>
          <th>Manager</th>
          <th>Action Type</th>
          <th>Status</th>
          <th>Create Time</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td>{formatName(item.name)}</td>
            <td>{formatName(item.surName)}</td>
            <td>{item.employeeNumber ?? "—"}</td>
            <td>{item.manager ?? "—"}</td>
            <td>
              <span
                className="results-preview__badge"
                style={{ backgroundColor: ACTION_TYPE_COLORS[item.actionType] ?? "#999" }}
              >
                {ACTION_TYPE_LABELS[item.actionType] ?? item.actionType}
              </span>
            </td>
            <td>{item.status ?? "—"}</td>
            <td>{formatDateTime(item.createTime)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}