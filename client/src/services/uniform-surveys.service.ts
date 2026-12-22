import type { ListFilters } from "@/types/common";
import type {
  EligibleEmployee,
  UniformPrint,
  UniformResponseInput,
  UniformSummaryRow,
  UniformSurvey,
  UniformSurveyInput,
  UniformSurveyListItem,
} from "@/types/uniform-surveys";
import { api, toParams } from "@/lib/api";

export const uniformSurveysService = {
  list: () =>
    api
      .get<UniformSurveyListItem[]>("/api/uniform-surveys")
      .then((r) => r.data),

  get: (id: number) =>
    api.get<UniformSurvey>(`/api/uniform-surveys/${id}`).then((r) => r.data),

  create: (input: UniformSurveyInput) =>
    api.post("/api/uniform-surveys", input),

  update: (id: number, input: UniformSurveyInput) =>
    api.patch(`/api/uniform-surveys/${id}`, input),

  listEmployees: (id: number, filters: ListFilters) =>
    api
      .get<EligibleEmployee[]>(`/api/uniform-surveys/${id}/employees`, {
        params: toParams(filters),
      })
      .then((r) => r.data),

  summary: (id: number) =>
    api
      .get<UniformSummaryRow[]>(`/api/uniform-surveys/${id}/summary`)
      .then((r) => r.data),

  saveResponse: (id: number, employeeId: number, input: UniformResponseInput) =>
    api.put(`/api/uniform-surveys/${id}/responses/${employeeId}`, input),

  removeResponse: (id: number, employeeId: number) =>
    api.delete(`/api/uniform-surveys/${id}/responses/${employeeId}`),

  receive: (id: number, employeeId: number, signature: string) =>
    api.post(`/api/uniform-surveys/${id}/responses/${employeeId}/receive`, {
      signature,
    }),

  print: (id: number, departmentId: number) =>
    api
      .get<UniformPrint>(`/api/uniform-surveys/${id}/print`, {
        params: { departmentId },
      })
      .then((r) => r.data),
};
