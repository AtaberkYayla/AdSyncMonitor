import * as XLSX from "xlsx";
import { formatDate } from "./formatDate";
import { ACTION_TYPE_CONFIG } from "../config/actionTypeConfig";

function getExportCellValue(col, user) {
  const value = user[col.key];

  switch (col.type) {
    case "date":
      return formatDate(value);
    case "actionType":
      return ACTION_TYPE_CONFIG[value]?.label ?? value ?? "";
    default:
      return value ?? "";
  }
}

/**
 * @param {object[]} users - rows currently loaded on screen
 * @param {object[]} visibleColumns - COLUMN_CONFIG entries currently shown, in table order
 * @param {number} page - current page number, used in the filename
 */
export function exportUsersToExcel(users, visibleColumns, page) {
  const rows = users.map((user) =>
    Object.fromEntries(
      visibleColumns.map((col) => [col.label, getExportCellValue(col, user)]),
    ),
  );

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: visibleColumns.map((col) => col.label),
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "AD Sync Records");

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  XLSX.writeFile(workbook, `AdSyncRecords_p${page}_${timestamp}.xlsx`);
}
