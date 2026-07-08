import { useState, useEffect } from "react";
import DateRangeFilter from "./DateRangeFilter";
import SelectFilter from "./SelectFilter";
import TextFilter from "./TextFilter";

const NAME_PATTERN = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s-]*$/;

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
  return { from: null, to: null };
}

/**
 * @param {Object} props
 * @param {(filters: Object) => void} props.onSearch
 * @param {Object} [props.defaultFilters]
 */
export default function FilterBar({ onSearch, defaultFilters = {} }) {
  const [search, setSearch] = useState(defaultFilters.search ?? null);
  const [name, setName] = useState(defaultFilters.name ?? null);
  const [surName, setSurName] = useState(defaultFilters.surName ?? null);
  const [actionType, setActionType] = useState(
    defaultFilters.actionType ?? null,
  );
  const [status, setStatus] = useState(defaultFilters.status ?? null);
  const [dateRange, setDateRange] = useState(
    defaultFilters.createTimeFrom && defaultFilters.createTimeTo
      ? { from: defaultFilters.createTimeFrom, to: defaultFilters.createTimeTo }
      : getDefaultDateRange(),
  );
  const [sortBy, setSortBy] = useState(defaultFilters.sortBy ?? "CreateTime");
  const [sortDirection, setSortDirection] = useState(
    defaultFilters.sortDirection ?? "desc",
  );

  function compileFilters(overrides = {}) {
    const effectiveDateRange = overrides.dateRange ?? dateRange;
    return {
      search: search?.trim() || undefined,
      name: name?.trim() || undefined,
      surName: surName?.trim() || undefined,
      actionType: actionType || undefined,
      status: status || undefined,
      createTimeFrom: effectiveDateRange?.from || undefined,
      createTimeTo: effectiveDateRange?.to || undefined,
      sortBy,
      sortDirection,
    };
  }

  // Apply the default filters (all time, CreateTime DESC)
  useEffect(() => {
    onSearch(compileFilters());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(compileFilters());
  }

  function handleDatePresetSelect(range) {
    onSearch(compileFilters({ dateRange: range }));
  }

  function handleReset() {
    setSearch(null);
    setName(null);
    setSurName(null);
    setActionType(null);
    setStatus(null);
    setDateRange(getDefaultDateRange());
    setSortBy("CreateTime");
    setSortDirection("desc");

    onSearch({
      sortBy: "CreateTime",
      sortDirection: "desc",
    });
  }

  return (
    <form
      className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3"
      onSubmit={handleSubmit}
    >
      <TextFilter
        label="Search"
        variant="search"
        value={search}
        onChange={setSearch}
        placeholder="Search across all fields..."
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

      <SelectFilter
        label="Action Type"
        value={actionType}
        onChange={setActionType}
        options={ACTION_TYPE_OPTIONS}
      />
      <SelectFilter
        label="Status"
        value={status}
        onChange={setStatus}
        options={STATUS_OPTIONS}
      />

      <DateRangeFilter
        value={dateRange}
        onChange={setDateRange}
        onPresetSelect={handleDatePresetSelect}
      />

      <div className="flex items-center gap-1.5">
        <SelectFilter
          label="Sort by"
          value={sortBy}
          onChange={(v) => setSortBy(v || "CreateTime")}
          options={SORT_OPTIONS}
          allowEmpty={false}
        />
        <select
          aria-label="Sort direction"
          value={sortDirection}
          onChange={(e) => setSortDirection(e.target.value)}
          className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          <option value="desc">{getDirectionLabel(sortBy, "desc")}</option>
          <option value="asc">{getDirectionLabel(sortBy, "asc")}</option>
        </select>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="submit"
          className="rounded-full bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
        >
          Search
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-full border border-rose-300 bg-white px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
        >
          Reset filters
        </button>
      </div>
    </form>
  );
}
