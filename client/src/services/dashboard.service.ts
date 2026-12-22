import type { DashboardData } from "@/types/dashboard";
import { api } from "./client";

export const dashboardService = {
  get: () => api.get<DashboardData>("/api/dashboard").then((r) => r.data),
};
