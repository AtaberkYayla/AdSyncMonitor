import { formatDate } from "../../utils/formatDate";
import ActionTypeBadge from "./ActionTypeBadge";
import StatusBadge from "./StatusBadge";

export function renderCellValue(col, user) {
  const value = user[col.key];

  switch (col.type) {
    case "date":
      return formatDate(value);
    case "status":
      return <StatusBadge status={value} />;
    case "actionType":
      return <ActionTypeBadge actionType={value} />;
    default:
      return value ?? "undefined";
  }
}
