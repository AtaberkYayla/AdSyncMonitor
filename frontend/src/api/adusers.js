import { apiClient } from "./client";

/**
 * @typedef {Object} ADUserQueryParams
 * @property {string} [name]
 * @property {string} [surName]
 * @property {string} [actionType] - "I" | "D" | "M"
 * @property {string} [createTimeFrom] - ISO date string
 * @property {string} [createTimeTo] - ISO date string
 * @property {string} [sortBy] - "CreateTime" | "EmployeeNumber"
 * @property {string} [sortDirection] - "asc" | "desc"
 * @property {number} [page]
 * @property {number} [pageSize]
 */

/**
 * Fetches paginated ADUser records from the backend.
 * @param {ADUserQueryParams} params
 * @returns {Promise<Object>} PagedResult<ADUserDto>
 */
export async function getADUsers(params = {}) {
  const response = await apiClient.get("/adusers", { params });
  return response.data;
}