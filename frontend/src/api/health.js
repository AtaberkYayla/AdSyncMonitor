import { apiClient } from "./client";

/**
 * Calls the backend health endpoint.
 * @returns {Promise<{status: string, timestamp: string, service: string}>}
 */
export const getHealth = async () => {
  const response = await apiClient.get("/health");
  return response.data;
};
