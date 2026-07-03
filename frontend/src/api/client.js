import axios from "axios";

// Base URL comes from .env.development (VITE_API_BASE_URL)
const baseURL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});
