import * as XLSX from "xlsx-js-style";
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

function getAutoFitColumnWidths(rows, visibleColumns) {
  const MIN_WIDTH = 8;
  const MAX_WIDTH = 60;

  return visibleColumns.map((col) => {
    const headerLength = String(col.label ?? "").length;
    const maxDataLength = rows.reduce((max, row) => {
      const cellLength = String(row[col.label] ?? "").length;
      return Math.max(max, cellLength);
    }, 0);

    const width = Math.max(headerLength, maxDataLength) + 2;
    return { wch: Math.min(Math.max(width, MIN_WIDTH), MAX_WIDTH) };
  });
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

  const headers = visibleColumns.map((col) => col.label);
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  worksheet["!cols"] = getAutoFitColumnWidths(rows, visibleColumns);

  headers.forEach((_, colIndex) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIndex });
    const cell = worksheet[cellRef];
    if (cell) {
      cell.s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "BFBFBF" } },
      };
    }
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "AD Sync Records");

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  XLSX.writeFile(workbook, `AdSyncRecords_p${page}_${timestamp}.xlsx`);
}
