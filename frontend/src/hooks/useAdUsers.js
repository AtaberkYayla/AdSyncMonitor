import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getAdUsers } from "../api/adusers";

/**
 @param {object} queryParams - filters + sort + page/pageSize
 */
export function useAdUsers(queryParams) {
  return useQuery({
    queryKey: ["adusers", queryParams],
    queryFn: () => getAdUsers(queryParams),
    placeholderData: keepPreviousData,
    refetchInterval: 30000,
  });
}
