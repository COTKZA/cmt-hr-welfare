import type { ListFilters, Page } from "@/types/common";
import type {
  SickVisit,
  SickVisitInput,
  SickVisitPrint,
} from "@/types/sick-visits";
import { api, toParams } from "@/lib/api";

export const sickVisitsService = {
  list: (filters: ListFilters) =>
    api
      .get<Page<SickVisit>>("/api/sick-visits", { params: toParams(filters) })
      .then((r) => r.data),

  get: (id: number) =>
    api.get<SickVisit>(`/api/sick-visits/${id}`).then((r) => r.data),

  create: (input: SickVisitInput) => api.post("/api/sick-visits", input),

  update: (id: number, input: SickVisitInput) =>
    api.patch(`/api/sick-visits/${id}`, input),

  remove: (id: number) => api.delete(`/api/sick-visits/${id}`),

  approve: (id: number, approvedDate: string) =>
    api.post(`/api/sick-visits/${id}/approve`, { approvedDate }),

  receive: (id: number, receivedByName: string, signature: string) =>
    api.post(`/api/sick-visits/${id}/receive`, { receivedByName, signature }),

  linkMemo: (id: number, memoId: number | null) =>
    api.patch(`/api/sick-visits/${id}/memo`, { memoId }),

  print: (from: string, to: string) =>
    api
      .get<SickVisitPrint>("/api/sick-visits/print", { params: { from, to } })
      .then((r) => r.data),
};
