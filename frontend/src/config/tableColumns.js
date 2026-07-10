export const COLUMN_CONFIG = [
  { key: "name", label: "Name", type: "text", width: "60px" },
  {
    key: "secondName",
    label: "SecondName",
    type: "text",
    toggleable: true,
    width: "90px",
  },
  {
    key: "nameTercih",
    label: "NameTercih",
    type: "text",
    toggleable: true,
    width: "90px",
  },
  { key: "surName", label: "SurName", type: "text", width: "90px" },
  {
    key: "secondSurName",
    label: "SecondSurName",
    type: "text",
    toggleable: true,
    width: "90px",
  },
  {
    key: "surNameTercih",
    label: "SurNameTercih",
    type: "text",
    toggleable: true,
    width: "90px",
  },
  { key: "city", label: "City", type: "text", width: "60px" },
  { key: "office", label: "Office", type: "text", width: "160px" },
  { key: "company", label: "Company", type: "text", width: "150px" },
  { key: "department", label: "Department", type: "text", width: "110px" },
  { key: "state", label: "State", type: "text", width: "60px" },
  { key: "title", label: "Title", type: "text", width: "150px" },
  {
    key: "mobilePhone",
    label: "MobilePhone",
    type: "text",
    toggleable: true,
    width: "110px",
  },
  {
    key: "employeeNumber",
    label: "EmployeeNumber",
    type: "text",
    width: "95px",
  },
  {
    key: "managerEmployeeNumber",
    label: "ManagerEmployeeNumber",
    type: "text",
    width: "95px",
  },
  {
    key: "country",
    label: "Country",
    type: "text",
    toggleable: true,
    width: "80px",
  },
  { key: "manager", label: "Manager", type: "text", width: "150px" },
  {
    key: "createTime",
    label: "CreateTime",
    type: "date",
    muted: true,
    width: "150px",
  },
  {
    key: "updateTime",
    label: "UpdateTime",
    type: "date",
    muted: true,
    toggleable: true,
    width: "150px",
  },
  { key: "status", label: "Status", type: "status", width: "85px" },
  {
    key: "actionType",
    label: "ActionType",
    type: "actionType",
    width: "85px",
  },
  {
    key: "displayName",
    label: "DisplayName",
    type: "text",
    alwaysHidden: true,
    width: "90px",
  },
  {
    key: "referenceGuid",
    label: "ReferenceGuid",
    type: "text",
    toggleable: true,
    width: "220px",
  },
  { key: "termDate", label: "TermDate", type: "text", width: "120px" },
];

export const DEFAULT_HIDDEN_COLUMN_KEYS = COLUMN_CONFIG.filter(
  (col) => col.toggleable || col.alwaysHidden,
).map((col) => col.key);

export const TOGGLEABLE_COLUMNS = COLUMN_CONFIG.filter((col) => col.toggleable);

function parsePx(value) {
  return typeof value === "string" ? parseInt(value, 10) || 0 : value || 0;
}

export const DEFAULT_VISIBLE_TABLE_WIDTH = COLUMN_CONFIG.filter(
  (col) => !col.toggleable && !col.alwaysHidden,
).reduce((sum, col) => sum + parsePx(col.width), 0);
