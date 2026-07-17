// Widths are sized per-column from realistic content (see
// database/adsync_schema_script.sql sample rows), not a single blanket
// number — 15 base (always-visible) columns can't all be a generous
// "standard" width and still fit on screen without scrolling, so short
// fixed-format fields (Status, ActionType, City, the *Num columns, dates)
// stay tight while Office/Title/Company get the larger sizes Özgür Bey
// asked for.
// Reserved for the row-detail eye icon, which renders in its own
// header-less column ahead of Name (see ADUserTable.jsx). Its 4ch, plus
// the 4ch added to Status/ActionType below so their pill badges stop
// crowding the next column, are both funded by shaving 1ch each off
// Office, Company, Title, and CreateTime (the widest base columns) per
// ch borrowed — so the table's total pixel width stays unchanged.
export const ACTION_COLUMN_WIDTH_PX = 32;

export const COLUMN_CONFIG = [
  { key: "name", label: "Name", type: "text", width: "12ch" },
  {
    key: "secondName",
    label: "SecondName",
    type: "text",
    toggleable: true,
    width: "12ch",
  },
  {
    key: "nameTercih",
    label: "NameTercih",
    type: "text",
    toggleable: true,
    width: "10ch",
  },
  { key: "surName", label: "SurName", type: "text", width: "10ch" },
  {
    key: "secondSurName",
    label: "SecondSurName",
    type: "text",
    toggleable: true,
    width: "10ch",
  },
  {
    key: "surNameTercih",
    label: "SurNameTercih",
    type: "text",
    toggleable: true,
    width: "13ch",
  },
  // ActionType/Status pulled up here (right after the name columns) so
  // they land in the first few table columns and are visible without
  // scrolling, per Özgür Bey's request. Widened past their pill badges'
  // own padding (Status's "Completed" is the longest value) so the
  // badges get breathing room instead of crowding the next column.
  { key: "status", label: "Status", type: "status", width: "13ch" },
  {
    key: "actionType",
    label: "ActionType",
    type: "actionType",
    width: "11ch",
  },
  { key: "city", label: "City", type: "text", width: "9ch" },
  { key: "office", label: "Office", type: "text", width: "24ch" },
  { key: "company", label: "Company", type: "text", width: "24ch" },
  {
    key: "department",
    label: "Department",
    type: "text",
    width: "14ch",
  },
  { key: "state", label: "State", type: "text", width: "14ch" },
  { key: "title", label: "Title", type: "text", width: "24ch" },
  {
    key: "mobilePhone",
    label: "MobilePhone",
    type: "text",
    toggleable: true,
    width: "18ch",
  },
  {
    key: "employeeNumber",
    label: "EmployeeNum",
    type: "text",
    width: "10ch",
  },
  {
    key: "managerEmployeeNumber",
    label: "MgrEmployeeNum",
    type: "text",
    width: "12ch",
  },
  {
    key: "country",
    label: "Country",
    type: "text",
    toggleable: true,
    width: "10ch",
  },
  { key: "manager", label: "Manager", type: "text", width: "14ch" },
  {
    key: "createTime",
    label: "CreateTime",
    type: "date",
    muted: true,
    width: "17ch",
  },
  {
    key: "updateTime",
    label: "UpdateTime",
    type: "date",
    muted: true,
    toggleable: true,
    width: "19ch",
  },
  {
    key: "displayName",
    label: "DisplayName",
    type: "text",
    alwaysHidden: true,
    width: "12ch",
  },
  {
    key: "referenceGuid",
    label: "ReferenceGuid",
    type: "text",
    toggleable: true,
    width: "26ch",
  },
  { key: "termDate", label: "TermDate", type: "text", width: "14ch" },
];

export const DEFAULT_HIDDEN_COLUMN_KEYS = COLUMN_CONFIG.filter(
  (col) => col.toggleable || col.alwaysHidden,
).map((col) => col.key);

export const TOGGLEABLE_COLUMNS = COLUMN_CONFIG.filter((col) => col.toggleable);

/**
 * Base (non-toggleable, non-alwaysHidden) columns first, followed by any
 * revealed toggleable columns — same order the table renders in.
 * @param {string[]} hiddenColumns
 */
export function getVisibleColumns(hiddenColumns = []) {
  const hiddenSet = new Set(hiddenColumns);
  const baseColumns = COLUMN_CONFIG.filter(
    (col) => !col.toggleable && !col.alwaysHidden,
  );
  const revealedToggleableColumns = COLUMN_CONFIG.filter(
    (col) => col.toggleable && !hiddenSet.has(col.key),
  );
  return [...baseColumns, ...revealedToggleableColumns];
}

// Rough ch->px conversion (average character width for the table's
// sans-serif font at this size) used only to size the table's min-width
// threshold that decides when horizontal scrolling should kick in.
const CH_TO_PX = 8;

function widthToPx(value) {
  if (typeof value !== "string") return value || 0;
  const match = value.match(/^([\d.]+)(ch|px)?$/);
  if (!match) return parseInt(value, 10) || 0;
  const amount = parseFloat(match[1]);
  return match[2] === "ch" ? amount * CH_TO_PX : amount;
}

export const DEFAULT_VISIBLE_TABLE_WIDTH = COLUMN_CONFIG.filter(
  (col) => !col.toggleable && !col.alwaysHidden,
).reduce((sum, col) => sum + widthToPx(col.width), 0);
