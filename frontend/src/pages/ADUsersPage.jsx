import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAdUsers } from "../hooks/useAdUsers";
import ADUserTable from "../components/ADUserTable/ADUserTable";
import FilterBar from "../components/filters/FilterBar";
import PaginationControls from "../components/Pagination/PaginationControls";
import ResultCount from "../components/Pagination/ResultCount";

const PAGE_SIZE = 30;
const DEFAULT_SORT_BY = "CreateTime";
const DEFAULT_SORT_DIRECTION = "desc";

function buildFilterQueryParams(searchParams) {
  return {
    search: searchParams.get("search") ?? undefined,
    name: searchParams.get("name") ?? undefined,
    surName: searchParams.get("surName") ?? undefined,
    actionType: searchParams.get("actionType") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    createTimeFrom: searchParams.get("createTimeFrom") ?? undefined,
    createTimeTo: searchParams.get("createTimeTo") ?? undefined,
    sortBy: searchParams.get("sortBy") ?? DEFAULT_SORT_BY,
    sortDirection: searchParams.get("sortDirection") ?? DEFAULT_SORT_DIRECTION,
  };
}

function buildSearchParams(filters) {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.name) params.set("name", filters.name);
  if (filters.surName) params.set("surName", filters.surName);
  if (filters.actionType) params.set("actionType", filters.actionType);
  if (filters.status) params.set("status", filters.status);
  if (filters.createTimeFrom)
    params.set("createTimeFrom", filters.createTimeFrom);
  if (filters.createTimeTo) params.set("createTimeTo", filters.createTimeTo);
  params.set("sortBy", filters.sortBy ?? DEFAULT_SORT_BY);
  params.set("sortDirection", filters.sortDirection ?? DEFAULT_SORT_DIRECTION);

  return params;
}

export default function ADUsersPage() {
  const [searchParams] = useSearchParams();
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const page = Number.parseInt(pageParam, 10) || 1;

  const defaultFilters = useMemo(
    () => buildFilterQueryParams(searchParams),
    [searchParams],
  );

  const queryParams = useMemo(
    () => ({
      ...defaultFilters,
      page,
      pageSize: PAGE_SIZE,
    }),
    [defaultFilters, page],
  );

  const query = useAdUsers(queryParams);

  const handleSearch = (filters) => {
    const params = buildSearchParams(filters).toString();
    navigate(`/adusers/1${params ? `?${params}` : ""}`);
  };

  const handlePageChange = (nextPage) => {
    const params = searchParams.toString();
    navigate(`/adusers/${nextPage}${params ? `?${params}` : ""}`);
  };

  const users = query.data?.items ?? [];
  const totalCount = query.data?.totalCount;

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-6">
      <h1 className="text-xl font-semibold text-slate-800">AD Sync Records</h1>

      <FilterBar
        key={searchParams.toString()}
        onSearch={handleSearch}
        defaultFilters={defaultFilters}
        isSearching={query.isFetching}
      />

      <ResultCount count={totalCount} />

      {query.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
      {query.isError && (
        <p className="text-sm text-rose-600">
          Something went wrong while loading records.
        </p>
      )}

      {!query.isLoading && !query.isError && (
        <>
          <ADUserTable users={users} />

          <PaginationControls
            page={query.data?.page ?? page}
            totalPages={query.data?.totalPages ?? 1}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
