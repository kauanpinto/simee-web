import { apiFetch } from "../../shared/api.js";

export function fetchDashboard() {
  return apiFetch("/dashboard");
}

export const dashboardService = { fetchDashboard };
