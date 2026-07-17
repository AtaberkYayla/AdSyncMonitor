import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAdUsers } from "../hooks/useAdUsers";
import ADUserTable from "../components/ADUserTable/ADUserTable";
import FilterBar from "../components/filters/FilterBar";
import PaginationControls from "../components/Pagination/PaginationControls";
import PrevNextButtons from "../components/Pagination/PrevNextButtons";
import PageSizeSelector from "../components/Pagination/PageSizeSelector";
import ResultCount from "../components/Pagination/ResultCount";
import ErrorPanel from "../components/ErrorPanel";
import {
  DEFAULT_HIDDEN_COLUMN_KEYS,
  TOGGLEABLE_COLUMNS,
  getVisibleColumns,
} from "../config/tableColumns";
import ThemeToggle from "../components/theme/ThemeToggle";
import { exportUsersToExcel } from "../utils/exportToExcel";
import { getAllAdUsers } from "../api/adusers";

const DEFAULT_PAGE_SIZE = 30;
const DEFAULT_SORT_BY = "CreateTime";
const DEFAULT_SORT_DIRECTION = "desc";

// UI column keys (lowercase, matching ADUserTable's col.key) map to the
// backend's expected sort field names.
const COLUMN_KEY_TO_SORT_FIELD = {
  createTime: "CreateTime",
  name: "Name",
  surName: "SurName",
};

function buildFilterQueryParams(searchParams) {
  return {
    search: searchParams.get("search") ?? undefined,
    name: searchParams.get("name") ?? undefined,
    surName: searchParams.get("surName") ?? undefined,
    employeeNumber: searchParams.get("employeeNumber") ?? undefined,
    actionType: searchParams.get("actionType") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    createTimeFrom: searchParams.get("createTimeFrom") ?? undefined,
    createTimeTo: searchParams.get("createTimeTo") ?? undefined,
    dateAll: searchParams.get("dateAll") === "1",
    sort: searchParams.get("sort") ?? undefined,
    sortBy: searchParams.get("sortBy") ?? DEFAULT_SORT_BY,
    sortDirection: searchParams.get("sortDirection") ?? DEFAULT_SORT_DIRECTION,
  };
}

function buildSearchParams(filters, pageSize) {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.name) params.set("name", filters.name);
  if (filters.surName) params.set("surName", filters.surName);
  if (filters.employeeNumber)
    params.set("employeeNumber", filters.employeeNumber);
  if (filters.actionType) params.set("actionType", filters.actionType);
  if (filters.status) params.set("status", filters.status);
  if (filters.createTimeFrom)
    params.set("createTimeFrom", filters.createTimeFrom);
  if (filters.createTimeTo) params.set("createTimeTo", filters.createTimeTo);
  if (filters.dateAll) params.set("dateAll", "1");
  if (filters.sort) params.set("sort", filters.sort);
  params.set("pageSize", String(pageSize ?? DEFAULT_PAGE_SIZE));

  return params;
}

/**
 * Reads the *primary* (first-level) sort out of the URL, whether it's
 * expressed via the newer multi-level `sort=Field:dir,Field2:dir2` param
 * or the older `sortBy`/`sortDirection` pair.
 */
function getPrimarySort(searchParams) {
  const sortParam = searchParams.get("sort");
  if (sortParam) {
    const [first] = sortParam.split(",");
    const [field, direction] = first.split(":");
    return { field, direction: direction === "asc" ? "asc" : "desc" };
  }
  return {
    field: searchParams.get("sortBy") ?? DEFAULT_SORT_BY,
    direction: searchParams.get("sortDirection") === "asc" ? "asc" : "desc",
  };
}

export default function ADUsersPage() {
  const [searchParams] = useSearchParams();
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const page = Number.parseInt(pageParam, 10) || 1;
  const pageSize =
    Number.parseInt(searchParams.get("pageSize"), 10) || DEFAULT_PAGE_SIZE;

  const [hiddenColumns, setHiddenColumns] = useState(
    DEFAULT_HIDDEN_COLUMN_KEYS,
  );

  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(false);

  const handleToggleColumn = (key) => {
    setHiddenColumns((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleSelectAllColumns = () => setHiddenColumns([]);
  const handleDeselectAllColumns = () =>
    setHiddenColumns(TOGGLEABLE_COLUMNS.map((col) => col.key));

  const defaultFilters = useMemo(
    () => buildFilterQueryParams(searchParams),
    [searchParams],
  );

  const queryParams = useMemo(
    () => ({
      ...defaultFilters,
      page,
      pageSize,
    }),
    [defaultFilters, page, pageSize],
  );

  const query = useAdUsers(queryParams);

  const handleSearch = (filters) => {
    const params = buildSearchParams(filters, pageSize).toString();
    navigate(`/adusers/1${params ? `?${params}` : ""}`);
  };

  const handlePageChange = (nextPage) => {
    const params = searchParams.toString();
    navigate(`/adusers/${nextPage}${params ? `?${params}` : ""}`);
  };

  const handlePageSizeChange = (nextPageSize) => {
    const params = new URLSearchParams(searchParams);
    params.set("pageSize", String(nextPageSize));
    navigate(`/adusers/1?${params.toString()}`);
  };

  // Clicking a sortable column header always makes that column the
  // sole (primary) sort — standard "click a header to sort by it"
  // behavior, taking over from whatever FilterBar's sort UI had set.
  const primarySort = getPrimarySort(searchParams);
  const sortFieldKey = Object.keys(COLUMN_KEY_TO_SORT_FIELD).find(
    (key) => COLUMN_KEY_TO_SORT_FIELD[key] === primarySort.field,
  );
  const sortDirection = sortFieldKey ? primarySort.direction : undefined;

  const handleToggleSort = (columnKey) => {
    const backendField = COLUMN_KEY_TO_SORT_FIELD[columnKey];
    if (!backendField) return;

    const isCurrentlyActive = sortFieldKey === columnKey;
    const nextDirection = !isCurrentlyActive
      ? "asc"
      : sortDirection === "asc"
        ? "desc"
        : "asc";

    const params = new URLSearchParams(searchParams);
    params.set("sort", `${backendField}:${nextDirection}`);
    params.delete("sortBy");
    params.delete("sortDirection");
    navigate(`/adusers/1?${params.toString()}`);
  };

  const users = query.data?.items ?? [];
  const totalCount = query.data?.totalCount;
  const currentPage = query.data?.page ?? page;
  const totalPages = query.data?.totalPages ?? 1;

  // Exports every row matching the active filters/sort — not just the current
  // page — by fetching the full result set from the API first.
  const handleExportToExcel = async () => {
    setIsExporting(true);
    setExportError(false);
    try {
      const allUsers = await getAllAdUsers(queryParams);
      exportUsersToExcel(allUsers, getVisibleColumns(hiddenColumns));
    } catch {
      setExportError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1900px] space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3" style={{ height: "25px" }}>
          <img
            src="/bimar_logo.png"
            alt="logo"
            className="h-20 w-20 object-contain"
          />
          <h1 className="text-3xl font-ligth tracking-tight text-slate-900 sm:text-3xl antialiased">
            <strong>AD Sync Records</strong>
          </h1>
          <ResultCount count={totalCount} />
        </div>

        <div className="flex w-fullitems-center justify-end gap-3 full">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleExportToExcel}
            disabled={!totalCount || isExporting}
            className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white h-10"
          >
            <img src="/excel_logo.svg" className="h-10 w-10 object-contain" />
            {isExporting ? "Exporting…" : "Export to Excel"}
          </button>
          <PageSizeSelector
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
          />
          <PrevNextButtons
            page={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      <div className="w-full">
        <FilterBar
          onSearch={handleSearch}
          defaultFilters={defaultFilters}
          isSearching={query.isFetching}
          hiddenColumns={hiddenColumns}
          onToggleColumn={handleToggleColumn}
          onSelectAllColumns={handleSelectAllColumns}
          onDeselectAllColumns={handleDeselectAllColumns}
        />
      </div>
      {query.isLoading && !query.data && (
        <p className="text-sm text-slate-500">Loading…</p>
      )}
      {query.isError && (
        <ErrorPanel
          error={query.error}
          onRetry={() => query.refetch()}
          isRetrying={query.isFetching}
        />
      )}
      {exportError && (
        <p className="text-sm text-rose-600">
          Export failed. Please try again.
        </p>
      )}

      {query.data && !query.isError && (
        <>
          <ADUserTable
            users={users}
            hiddenColumns={hiddenColumns}
            sortField={sortFieldKey}
            sortDirection={sortDirection}
            onToggleSort={handleToggleSort}
          />

          <div className="flex items-center justify-center">
            <PaginationControls
              page={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </div>
  );
}
