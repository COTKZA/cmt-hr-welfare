import type { DashboardData } from "@/types/dashboard";
import { api } from "@/lib/api";

export const dashboardService = {
  get: () => api.get<DashboardData>("/api/dashboard").then((r) => r.data),
};
