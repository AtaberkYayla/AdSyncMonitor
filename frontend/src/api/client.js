import axios from "axios";

// Backend base URL. Override via .env: VITE_API_BASE_URL=http://localhost:5063/api/v1
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5063/api/v1",
  timeout: 10000,
});

export default apiClient;
