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
