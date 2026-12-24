import type { ListFilters, Page } from "@/types/common";
import type {
  NewHireIssue,
  NewHireIssueInput,
  NewHirePrint,
} from "@/types/new-hire-issues";
import { api, toParams } from "@/lib/api";

export const newHireIssuesService = {
  list: (filters: ListFilters) =>
    api
      .get<Page<NewHireIssue>>("/api/new-hire-issues", {
        params: toParams(filters),
      })
      .then((r) => r.data),

  get: (id: number) =>
    api.get<NewHireIssue>(`/api/new-hire-issues/${id}`).then((r) => r.data),

  create: (input: NewHireIssueInput) =>
    api.post<NewHireIssue>("/api/new-hire-issues", input).then((r) => r.data),

  update: (id: number, input: NewHireIssueInput) =>
    api
      .patch<NewHireIssue>(`/api/new-hire-issues/${id}`, input)
      .then((r) => r.data),

  remove: (id: number) => api.delete(`/api/new-hire-issues/${id}`),

  receive: (id: number, signature: string) =>
    api.post(`/api/new-hire-issues/${id}/receive`, { signature }),

  print: (date: string) =>
    api
      .get<NewHirePrint>("/api/new-hire-issues/print", { params: { date } })
      .then((r) => r.data),
};
