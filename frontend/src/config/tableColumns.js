export const COLUMN_CONFIG = [
  { key: "name", label: "Name", type: "text", emphasize: true, width: "60px" },
  { key: "secondName", label: "Second Name", type: "text", toggleable: true },
  {
    key: "nameTercih",
    label: "Preferred Name",
    type: "text",
    toggleable: true,
  },
  { key: "surName", label: "Surname", type: "text", width: "90px" },
  {
    key: "secondSurName",
    label: "Second Surname",
    type: "text",
    toggleable: true,
  },
  {
    key: "surNameTercih",
    label: "Preferred Surname",
    type: "text",
    toggleable: true,
  },
  { key: "city", label: "City", type: "text", width: "60px" },
  { key: "office", label: "Office", type: "text", width: "60px" },
  { key: "company", label: "Company", type: "text", width: "95px" },
  { key: "department", label: "Department", type: "text", width: "110px" },
  { key: "state", label: "State", type: "text", width: "60px" },
  { key: "title", label: "Title", type: "text", width: "60px" },
  { key: "mobilePhone", label: "Mobile Phone", type: "text", toggleable: true },
  {
    key: "employeeNumber",
    label: "Employee Number",
    type: "text",
    width: "95px",
  },
  {
    key: "managerEmployeeNumber",
    label: "Manager Employee Number",
    type: "text",
    width: "95px",
  },
  { key: "country", label: "Country", type: "text", toggleable: true },
  { key: "manager", label: "Manager", type: "text", width: "90px" },
  {
    key: "createTime",
    label: "Created",
    type: "date",
    muted: true,
    width: "90px",
  },
  {
    key: "updateTime",
    label: "Updated",
    type: "date",
    muted: true,
    toggleable: true,
  },
  { key: "status", label: "Status", type: "status", width: "85px" },
  {
    key: "actionType",
    label: "Action Type",
    type: "actionType",
    width: "85px",
  },
  {
    key: "displayName",
    label: "Display Name",
    type: "text",
    alwaysHidden: true,
  },
  {
    key: "referenceGuid",
    label: "Reference GUID",
    type: "text",
    toggleable: true,
  },
  { key: "termDate", label: "Term Date", type: "text", width: "60px" },
];

export const DEFAULT_HIDDEN_COLUMN_KEYS = COLUMN_CONFIG.filter(
  (col) => col.toggleable || col.alwaysHidden,
).map((col) => col.key);

export const TOGGLEABLE_COLUMNS = COLUMN_CONFIG.filter((col) => col.toggleable);

