import apiClient from "./client";

/**
 * @param {object} params
 * @param {string} [params.createTimeFrom] - ISO date string
 * @param {string} [params.createTimeTo] - ISO date string
 * @param {string} [params.actionType] - "I" | "D" | "M"
 * @param {string} [params.sortBy] - "CreateTime" | "EmployeeNumber"
 * @param {string} [params.sortDirection] - "asc" | "desc"
 * @param {number} [params.page]
 * @param {number} [params.pageSize]
 * @returns {Promise<{items: object[], page: number, pageSize: number, totalCount: number, totalPages: number}>}
 */
export async function getAdUsers(params = {}) {
  const { data } = await apiClient.get("/adusers", { params });
  return data;
}

/**
 * Fetches *every* record matching the given filters/sort, regardless of the
 * page/pageSize used by the on-screen table. The backend caps pageSize at 100,
 * so this pages through the full result set (100 rows at a time) and
 * concatenates the results — used by the "Export to Excel" action.
 *
 * @param {object} params - same filter/sort params as getAdUsers (page/pageSize are ignored)
 * @param {object} [options]
 * @param {number} [options.pageSize=100] - rows per request (backend max is 100)
 * @returns {Promise<object[]>} all matching rows, in sort order
 */
export async function getAllAdUsers(params = {}, { pageSize = 100 } = {}) {
  const firstPage = await getAdUsers({ ...params, page: 1, pageSize });
  const items = [...(firstPage.items ?? [])];

  const totalPages = firstPage.totalPages ?? 1;
  if (totalPages <= 1) return items;

  // Fetch the remaining pages in parallel, then append them in page order.
  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getAdUsers({ ...params, page: index + 2, pageSize }),
    ),
  );

  for (const page of remainingPages) {
    items.push(...(page.items ?? []));
  }

  return items;
}
