import type { ListFilters, Page } from "@/types/common";
import type {
  Employee,
  EmployeeInput,
  WelfareHistoryEntry,
} from "@/types/employees";
import { api, toParams } from "@/lib/api";

export const employeesService = {
  list: (filters: ListFilters) =>
    api
      .get<Page<Employee>>("/api/employees", { params: toParams(filters) })
      .then((r) => r.data),

  get: (id: number) =>
    api.get<Employee>(`/api/employees/${id}`).then((r) => r.data),

  create: (input: EmployeeInput) => api.post("/api/employees", input),

  update: (id: number, input: Partial<EmployeeInput>) =>
    api.patch(`/api/employees/${id}`, input),

  setEndDate: (id: number, endDate: string | null) =>
    api.patch(`/api/employees/${id}`, { endDate }),

  welfareHistory: (id: number) =>
    api
      .get<WelfareHistoryEntry[]>(`/api/employees/${id}/welfare-history`)
      .then((r) => r.data),
};
