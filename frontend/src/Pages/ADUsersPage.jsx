import { useNavigate, useParams } from "react-router-dom";
import { useAdUsers } from "../hooks/useAdUsers";
import ADUserTable from "../components/ADUserTable/ADUserTable";
import PaginationControls from "../components/Pagination/PaginationControls";
import ResultCount from "../components/Pagination/ResultCount";

const PAGE_SIZE = 30;

export default function ADUsersPage() {
  const { page: pageParam } = useParams();
  const navigate = useNavigate();

  const page = Number.parseInt(pageParam, 10) || 1;

  const query = useAdUsers({
    sortBy: "CreateTime",
    sortDirection: "desc",
    page,
    pageSize: PAGE_SIZE,
  });

  const handlePageChange = (nextPage) => {
    navigate(`/adusers/${nextPage}`);
  };

  const users = query.data?.items ?? [];
  const totalCount = query.data?.totalCount;

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-6">
      <h1 className="text-xl font-semibold text-slate-800">AD Sync Records</h1>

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
