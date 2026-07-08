import { useState, useEffect } from "react";
import DateRangeFilter from "./DateRangeFilter";
import SelectFilter from "./SelectFilter";
import TextFilter from "./TextFilter";

const NAME_PATTERN = /^[a-zA-ZçÇğĞıİöÖşŞüÜ\s-]*$/;

const ACTION_TYPE_OPTIONS = [
  { value: "I", label: "Insert" },
  { value: "D", label: "Delete" },
  { value: "M", label: "Modify" },
];

const SORT_FIELDS = [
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
  if (field === "CreateTime")
    return direction === "desc" ? "New → Old" : "Old → New";
  if (field === "Status")
    return direction === "asc"
      ? "New → Completed → Error"
      : "Error → Completed → New";
  return direction === "asc" ? "A → Z" : "Z → A";
}

const SORT_COMBINED_OPTIONS = SORT_FIELDS.flatMap((field) => [
  {
    value: `${field.value}:desc`,
    label: `${field.label} (${getDirectionLabel(field.value, "desc")})`,
  },
  {
    value: `${field.value}:asc`,
    label: `${field.label} (${getDirectionLabel(field.value, "asc")})`,
  },
]);

function getDefaultDateRange() {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date();
  from.setDate(from.getDate() - 1);
  from.setHours(0, 0, 0, 0);
  return { from: from.toISOString(), to: to.toISOString() };
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
    >
      <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <line
        x1="13.8"
        y1="14"
        x2="18"
        y2="18.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * @param {Object} props
 * @param {(filters: Object) => void} props.onSearch
 * @param {boolean} [props.isSearching]
 * @param {Object} [props.defaultFilters] - initial filter values, typically derived from the URL
 */
export default function FilterBar({
  onSearch,
  isSearching = false,
  defaultFilters = {},
}) {
  // Computed once via lazy initializer — stable across re-renders,
  // and safe to read during render (unlike a ref's .current).
  const [defaultDateRange] = useState(() => getDefaultDateRange());

  const initialDateRange =
    defaultFilters.createTimeFrom || defaultFilters.createTimeTo
      ? {
          from: defaultFilters.createTimeFrom ?? null,
          to: defaultFilters.createTimeTo ?? null,
        }
      : defaultDateRange;

  const [search, setSearch] = useState(defaultFilters.search ?? null);
  const [name, setName] = useState(defaultFilters.name ?? null);
  const [surName, setSurName] = useState(defaultFilters.surName ?? null);
  const [actionType, setActionType] = useState(
    defaultFilters.actionType ?? null,
  );
  const [dateRange, setDateRange] = useState(initialDateRange);
  const [sortBy, setSortBy] = useState(defaultFilters.sortBy ?? "CreateTime");
  const [sortDirection, setSortDirection] = useState(
    defaultFilters.sortDirection ?? "desc",
  );
  const [showAdvanced, setShowAdvancedState] = useState(() => {
    try {
      return (
        sessionStorage.getItem("aduser-filterbar-advanced-open") === "true"
      );
    } catch {
      return false;
    }
  });

  function setShowAdvanced(value) {
    setShowAdvancedState(value);
    try {
      sessionStorage.setItem("aduser-filterbar-advanced-open", String(value));
    } catch {
      // sessionStorage unavailable — fail silently, just won't persist
    }
  }

  function compileFilters(overrides = {}) {
    const eff = {
      search: overrides.search !== undefined ? overrides.search : search,
      name: overrides.name !== undefined ? overrides.name : name,
      surName: overrides.surName !== undefined ? overrides.surName : surName,
      actionType:
        overrides.actionType !== undefined ? overrides.actionType : actionType,
      dateRange:
        overrides.dateRange !== undefined ? overrides.dateRange : dateRange,
      sortBy: overrides.sortBy !== undefined ? overrides.sortBy : sortBy,
      sortDirection:
        overrides.sortDirection !== undefined
          ? overrides.sortDirection
          : sortDirection,
    };

    return {
      search: eff.search?.trim() || undefined,
      name: eff.name?.trim() || undefined,
      surName: eff.surName?.trim() || undefined,
      actionType: eff.actionType || undefined,
      createTimeFrom: eff.dateRange?.from || undefined,
      createTimeTo: eff.dateRange?.to || undefined,
      sortBy: eff.sortBy,
      sortDirection: eff.sortDirection,
    };
  }

  function runSearch(overrides = {}) {
    onSearch(compileFilters(overrides));
  }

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

  function handleSortChange(combinedValue) {
    const [field, direction] = combinedValue.split(":");
    setSortBy(field);
    setSortDirection(direction);
  }

  function handleReset() {
    setSearch(null);
    setName(null);
    setSurName(null);
    setActionType(null);
    setDateRange(defaultDateRange);
    setSortBy("CreateTime");
    setSortDirection("desc");
    runSearch({
      search: null,
      name: null,
      surName: null,
      actionType: null,
      dateRange: defaultDateRange,
      sortBy: "CreateTime",
      sortDirection: "desc",
    });
  }

  const isDefaultView =
    !search &&
    !name &&
    !surName &&
    !actionType &&
    dateRange === defaultDateRange &&
    sortBy === "CreateTime" &&
    sortDirection === "desc";

  const chips = [
    search && {
      key: "search",
      label: `Search: "${search}"`,
      onRemove: () => {
        setSearch(null);
        runSearch({ search: null });
      },
    },
    name && {
      key: "name",
      label: `Name: "${name}"`,
      onRemove: () => {
        setName(null);
        runSearch({ name: null });
      },
    },
    surName && {
      key: "surName",
      label: `SurName: "${surName}"`,
      onRemove: () => {
        setSurName(null);
        runSearch({ surName: null });
      },
    },
    actionType && {
      key: "actionType",
      label: `Action: ${ACTION_TYPE_OPTIONS.find((o) => o.value === actionType)?.label ?? actionType}`,
      onRemove: () => {
        setActionType(null);
        runSearch({ actionType: null });
      },
    },
  ].filter(Boolean);

  return (
    <form
      className={`filter-bar ${isDefaultView ? "" : "filter-bar--active"}`}
      onSubmit={handleSubmit}
    >
      <div className="filter-bar__global-search">
        <TextFilter
          label="Search"
          value={search}
          onChange={setSearch}
          placeholder="Search across all fields..."
          icon={<SearchIcon />}
        />
        <button
          type="submit"
          className="filter-bar__search"
          disabled={isSearching}
        >
          {isSearching ? "Searching..." : "Search"}
        </button>
        {!isDefaultView && (
          <button
            type="button"
            className="filter-bar__reset"
            onClick={handleReset}
          >
            Reset filters
          </button>
        )}
      </div>

      {chips.length > 0 && (
        <div className="filter-bar__chips">
          {chips.map((chip) => (
            <span key={chip.key} className="filter-bar__chip">
              {chip.label}
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove ${chip.label}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        className="filter-bar__advanced-toggle"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? "Hide advanced filters ▴" : "Show advanced filters ▾"}
      </button>

      {showAdvanced && (
        <div className="filter-bar__advanced">
          <TextFilter
            label="Name"
            value={name}
            onChange={setName}
            pattern={NAME_PATTERN}
            placeholder="Contains..."
          />
          <TextFilter
            label="SurName"
            value={surName}
            onChange={setSurName}
            pattern={NAME_PATTERN}
            placeholder="Contains..."
          />
          <SelectFilter
            label="Action Type"
            value={actionType}
            onChange={setActionType}
            options={ACTION_TYPE_OPTIONS}
          />
          <DateRangeFilter
            value={dateRange}
            onChange={setDateRange}
            onPresetSelect={handleDatePresetSelect}
          />
          <SelectFilter
            label="Sort by"
            value={`${sortBy}:${sortDirection}`}
            onChange={handleSortChange}
            options={SORT_COMBINED_OPTIONS}
            allowEmpty={false}
          />
        </div>
      )}
    </form>
  );
}
