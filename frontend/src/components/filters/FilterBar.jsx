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
    return direction === "asc" ? "New → Completed → Error" : "Error → Completed → New";
  }
  return direction === "asc" ? "A → Z" : "Z → A";
}

const ACTION_TYPE_OPTIONS = [
  { value: "I", label: "Insert" },
  { value: "D", label: "Delete" },
  { value: "M", label: "Modify" },
];

function getDefaultDateRange() {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date();
  from.setDate(from.getDate() - 1);
  from.setHours(0, 0, 0, 0);
  return { from: from.toISOString(), to: to.toISOString() };
}

/**
 * @param {Object} props
 * @param {(filters: Object) => void} props.onSearch
 */
export default function FilterBar({ onSearch }) {
  const [search, setSearch] = useState(null);
  const [name, setName] = useState(null);
  const [surName, setSurName] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [dateRange, setDateRange] = useState(getDefaultDateRange());
  const [sortBy, setSortBy] = useState("CreateTime");
  const [sortDirection, setSortDirection] = useState("desc");

  function compileFilters(overrides = {}) {
    const effectiveDateRange = overrides.dateRange ?? dateRange;
    return {
      search: search?.trim() || undefined,
      name: name?.trim() || undefined,
      surName: surName?.trim() || undefined,
      actionType: actionType || undefined,
      createTimeFrom: effectiveDateRange?.from || undefined,
      createTimeTo: effectiveDateRange?.to || undefined,
      sortBy,
      sortDirection,
    };
  }

  // Apply the default view (last 1 day, CreateTime DESC) on first mount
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

  return (
    <form className="filter-bar" onSubmit={handleSubmit}>
      <div className="filter-bar__global-search">
        <TextFilter
          label="Search"
          value={search}
          onChange={setSearch}
          placeholder="Search across all fields..."
        />
        <button type="submit" className="filter-bar__search">
          Search
        </button>
      </div>

      <div className="filter-bar__advanced">
        <TextFilter label="Name" value={name} onChange={setName} pattern={NAME_PATTERN} placeholder="Contains..." />
        <TextFilter label="SurName" value={surName} onChange={setSurName} pattern={NAME_PATTERN} placeholder="Contains..." />
        <SelectFilter label="Action Type" value={actionType} onChange={setActionType} options={ACTION_TYPE_OPTIONS} />
        <DateRangeFilter value={dateRange} onChange={setDateRange} onPresetSelect={handleDatePresetSelect} />
	<div className="sort-control">
  <SelectFilter
  label="Sort by"
  value={sortBy}
  onChange={(v) => setSortBy(v || "CreateTime")}
  options={SORT_OPTIONS}
  allowEmpty={false}
/>
  <label className="select-filter">
    Direction
    <select value={sortDirection} onChange={(e) => setSortDirection(e.target.value)}>
      <option value="desc">{getDirectionLabel(sortBy, "desc")}</option>
      <option value="asc">{getDirectionLabel(sortBy, "asc")}</option>
    </select>
  </label>
</div>
      </div>
    </form>
  );
}