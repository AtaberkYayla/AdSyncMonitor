import { useState, useEffect } from "react";
import DateRangeFilter from "./DateRangeFilter";
import { PRESETS, computeRange } from "../../utils/dateRangePresets";
import SelectFilter from "./SelectFilter";
import TextFilter from "./TextFilter";
import ColumnVisibilityDropdown from "../ADUserTable/ColumnVisibilityDropdown";

const NAME_PATTERN = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s-]*$/;
const EMPLOYEE_NUMBER_PATTERN = /^[0-9]*$/;

const SORT_OPTIONS = [
  { value: "CreateTime", label: "Create Time" },
  { value: "Name", label: "Name" },
  { value: "SurName", label: "SurName" },
  { value: "Status", label: "Status" },
  { value: "EmployeeNumber", label: "Employee Number" },
  { value: "City", label: "City" },
  { value: "Department", label: "Department" },
  { value: "Title", label: "Title" },
  { value: "Company", label: "Company" },
  { value: "Office", label: "Office" },
  { value: "Manager", label: "Manager" },
];

const MAX_SORT_LEVELS = 3;

function getDirectionLabel(field, direction) {
  if (field === "CreateTime") {
    return direction === "desc" ? "New → Old" : "Old → New";
  }
  if (field === "Status") {
    return direction === "asc"
      ? "New → Completed → Error"
      : "Error → Completed → New";
  }
  return direction === "asc" ? "A → Z" : "Z → A";
}

const ACTION_TYPE_OPTIONS = [
  { value: "I", label: "Insert" },
  { value: "D", label: "Delete" },
  { value: "M", label: "Modify" },
];

const STATUS_OPTIONS = [
  { value: "New", label: "New" },
  { value: "Completed", label: "Completed" },
  { value: "Error", label: "Error" },
];

function getDefaultDateRange() {
  const lastWeekPreset = PRESETS.find((preset) => preset.key === "1w");
  return computeRange(lastWeekPreset);
}

function parseSortLevels(sortParam, legacySortBy, legacySortDirection) {
  if (sortParam) {
    const levels = sortParam
      .split(",")
      .map((part) => {
        const [field, direction] = part.split(":");
        return { field, direction: direction === "asc" ? "asc" : "desc" };
      })
      .filter((level) => SORT_OPTIONS.some((o) => o.value === level.field));
    if (levels.length > 0) return levels.slice(0, MAX_SORT_LEVELS);
  }
  return [
    {
      field: legacySortBy || "CreateTime",
      direction: legacySortDirection === "asc" ? "asc" : "desc",
    },
  ];
}

function compileSortString(levels) {
  return levels.map((l) => `${l.field}:${l.direction}`).join(",");
}

/**
 * @param {Object} props
 * @param {(filters: Object) => void} props.onSearch
 * @param {Object} [props.defaultFilters]
 * @param {string[]} [props.hiddenColumns] - keys of table columns currently hidden
 * @param {(key: string) => void} [props.onToggleColumn] - toggles a column's visibility
 * @param {() => void} [props.onSelectAllColumns] - reveals every toggleable column
 * @param {() => void} [props.onDeselectAllColumns] - hides every toggleable column
 */
export default function FilterBar({
  onSearch,
  defaultFilters = {},
  isSearching = false,
  hiddenColumns = [],
  onToggleColumn = () => {},
  onSelectAllColumns = () => {},
  onDeselectAllColumns = () => {},
}) {
  const [search, setSearch] = useState(defaultFilters.search ?? null);
  const [name, setName] = useState(defaultFilters.name ?? null);
  const [surName, setSurName] = useState(defaultFilters.surName ?? null);
  const [employeeNumber, setEmployeeNumber] = useState(
    defaultFilters.employeeNumber ?? null,
  );
  const [actionType, setActionType] = useState(
    defaultFilters.actionType ?? null,
  );
  const [status, setStatus] = useState(defaultFilters.status ?? "");
  const [dateRange, setDateRange] = useState(() => {
    if (defaultFilters.dateAll) return { from: null, to: null };
    if (defaultFilters.createTimeFrom && defaultFilters.createTimeTo) {
      return {
        from: defaultFilters.createTimeFrom,
        to: defaultFilters.createTimeTo,
      };
    }
    return getDefaultDateRange();
  });
  const [sortLevels, setSortLevels] = useState(() =>
    parseSortLevels(
      defaultFilters.sort,
      defaultFilters.sortBy,
      defaultFilters.sortDirection,
    ),
  );

  function normalizeStatusValue(value) {
    if (value === null || value === undefined) return undefined;
    const normalized = String(value).trim();
    if (!normalized) return undefined;
    return ["All", "All States", "All statuses", "All status"].includes(
      normalized,
    )
      ? undefined
      : normalized;
  }

  function compileFilters(overrides = {}) {
    const eff = {
      search: overrides.search !== undefined ? overrides.search : search,
      name: overrides.name !== undefined ? overrides.name : name,
      surName: overrides.surName !== undefined ? overrides.surName : surName,
      employeeNumber:
        overrides.employeeNumber !== undefined
          ? overrides.employeeNumber
          : employeeNumber,
      actionType:
        overrides.actionType !== undefined ? overrides.actionType : actionType,
      status: overrides.status !== undefined ? overrides.status : status,
      dateRange:
        overrides.dateRange !== undefined ? overrides.dateRange : dateRange,
      sortLevels:
        overrides.sortLevels !== undefined ? overrides.sortLevels : sortLevels,
    };

    const isAllTime = !eff.dateRange?.from && !eff.dateRange?.to;

    return {
      search: eff.search?.trim() || undefined,
      name: eff.name?.trim() || undefined,
      surName: eff.surName?.trim() || undefined,
      employeeNumber: eff.employeeNumber?.trim() || undefined,
      actionType: eff.actionType || undefined,
      status: normalizeStatusValue(eff.status),
      createTimeFrom: eff.dateRange?.from || undefined,
      createTimeTo: eff.dateRange?.to || undefined,
      dateAll: isAllTime || undefined,
      sort: compileSortString(eff.sortLevels),
    };
  }

  function runSearch(overrides = {}) {
    onSearch(compileFilters(overrides));
  }

  // Apply the default filters on first mount
  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    runSearch();
  }

  function handleDatePresetSelect(range) {
    runSearch({ dateRange: range });
  }

  function handleActionTypeChange(value) {
    setActionType(value);
    runSearch({ actionType: value });
  }

  function handleStatusChange(value) {
    setStatus(value);
    runSearch({ status: value });
  }

  function handleSortFieldChange(index, field) {
    const next = sortLevels.map((level, i) =>
      i === index ? { ...level, field } : level,
    );
    setSortLevels(next);
    runSearch({ sortLevels: next });
  }

  function handleSortDirectionChange(index, direction) {
    const next = sortLevels.map((level, i) =>
      i === index ? { ...level, direction } : level,
    );
    setSortLevels(next);
    runSearch({ sortLevels: next });
  }

  function handleAddSortLevel() {
    const usedFields = new Set(sortLevels.map((l) => l.field));
    const nextField = SORT_OPTIONS.find((o) => !usedFields.has(o.value));
    if (!nextField) return;
    const next = [...sortLevels, { field: nextField.value, direction: "asc" }];
    setSortLevels(next);
    runSearch({ sortLevels: next });
  }

  function handleRemoveSortLevel(index) {
    if (sortLevels.length <= 1) return;
    const next = sortLevels.filter((_, i) => i !== index);
    setSortLevels(next);
    runSearch({ sortLevels: next });
  }

  function handleReset() {
    const defaultSort = [{ field: "CreateTime", direction: "desc" }];
    setSearch(null);
    setName(null);
    setSurName(null);
    setEmployeeNumber(null);
    setActionType(null);
    setStatus("");
    setDateRange(getDefaultDateRange());
    setSortLevels(defaultSort);

    runSearch({
      search: null,
      name: null,
      surName: null,
      employeeNumber: null,
      actionType: null,
      status: "",
      dateRange: getDefaultDateRange(),
      sortLevels: defaultSort,
    });
  }

  const usedFieldsPerLevel = sortLevels.map((l) => l.field);
  const canAddSortLevel =
    sortLevels.length < MAX_SORT_LEVELS &&
    sortLevels.length < SORT_OPTIONS.length;

  return (
    <form
      className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3"
      onSubmit={handleSubmit}
    >
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <TextFilter
            label="Search"
            variant="search"
            value={search}
            onChange={setSearch}
            placeholder='Try "Ahmet Yılmaz", a city, or a department...'
          />

          <TextFilter
            label="Name"
            value={name}
            onChange={setName}
            pattern={NAME_PATTERN}
          />
          <TextFilter
            label="SurName"
            value={surName}
            onChange={setSurName}
            pattern={NAME_PATTERN}
          />

          <TextFilter
            label="Employee No"
            value={employeeNumber}
            onChange={setEmployeeNumber}
            pattern={EMPLOYEE_NUMBER_PATTERN}
            maxLength={30}
          />

          <SelectFilter
            label="Action Type"
            value={actionType}
            onChange={handleActionTypeChange}
            options={ACTION_TYPE_OPTIONS}
            placeholder="All action types"
          />
          <SelectFilter
            label="Status"
            value={status}
            onChange={handleStatusChange}
            options={STATUS_OPTIONS}
            placeholder="All statuses"
          />
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Search looks across Name, SurName, City, Office, Company, Department,
          Title, and Manager.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <DateRangeFilter
            value={dateRange}
            onChange={setDateRange}
            onPresetSelect={handleDatePresetSelect}
          />
          <ColumnVisibilityDropdown
            hiddenColumns={hiddenColumns}
            onToggleColumn={onToggleColumn}
            onSelectAllColumns={onSelectAllColumns}
            onDeselectAllColumns={onDeselectAllColumns}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isSearching}
            className="rounded-full bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-rose-300 bg-white px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            Reset filters
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {sortLevels.map((level, index) => {
          const availableOptions = SORT_OPTIONS.filter(
            (o) =>
              o.value === level.field || !usedFieldsPerLevel.includes(o.value),
          );
          return (
            <div key={index} className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400">
                {index === 0 ? "Sort by" : "Then by"}
              </span>
              <SelectFilter
                label={index === 0 ? "Sort by" : "Then by"}
                value={level.field}
                onChange={(v) =>
                  handleSortFieldChange(index, v || "CreateTime")
                }
                options={availableOptions}
                allowEmpty={false}
              />
              <select
                aria-label="Sort direction"
                value={level.direction}
                onChange={(e) =>
                  handleSortDirectionChange(index, e.target.value)
                }
                className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                <option value="desc">
                  {getDirectionLabel(level.field, "desc")}
                </option>
                <option value="asc">
                  {getDirectionLabel(level.field, "asc")}
                </option>
              </select>
              {sortLevels.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSortLevel(index)}
                  aria-label="Remove sort level"
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        {canAddSortLevel && (
          <button
            type="button"
            onClick={handleAddSortLevel}
            className="rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs font-medium text-slate-500 hover:border-slate-400 hover:text-slate-700"
          >
            + Add sort level
          </button>
        )}
      </div>
    </form>
  );
}
