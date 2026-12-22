import type { ListFilters, Page } from "@/types/common";
import type {
  BenefitEstimate,
  EstimateQuery,
  FuneralClaim,
  FuneralClaimDetail,
  FuneralClaimInput,
  FuneralPrint,
  FuneralRate,
  FuneralRateInput,
  Relationship,
} from "@/types/funeral-claims";
import { api, toParams } from "@/lib/api";

export const funeralClaimsService = {
  list: (filters: ListFilters) =>
    api
      .get<Page<FuneralClaim>>("/api/funeral-claims", {
        params: toParams(filters),
      })
      .then((r) => r.data),

  get: (id: number) =>
    api
      .get<FuneralClaimDetail>(`/api/funeral-claims/${id}`)
      .then((r) => r.data),

  estimate: (params: EstimateQuery) =>
    api
      .get<BenefitEstimate>("/api/funeral-claims/estimate", { params })
      .then((r) => r.data),

  create: (input: FuneralClaimInput) =>
    api
      .post<FuneralClaimDetail>("/api/funeral-claims", input)
      .then((r) => r.data),

  update: (id: number, input: FuneralClaimInput) =>
    api
      .patch<FuneralClaimDetail>(`/api/funeral-claims/${id}`, input)
      .then((r) => r.data),

  remove: (id: number) => api.delete(`/api/funeral-claims/${id}`),

  settle: (id: number, benefitAmount: number) =>
    api.post(`/api/funeral-claims/${id}/settle`, { benefitAmount }),

  unsettle: (id: number) => api.delete(`/api/funeral-claims/${id}/settle`),

  print: (year: number) =>
    api
      .get<FuneralPrint>("/api/funeral-claims/print", { params: { year } })
      .then((r) => r.data),

  listRelationships: () =>
    api.get<Relationship[]>("/api/relationships").then((r) => r.data),

  createRelationship: (input: Relationship) =>
    api.post("/api/relationships", input),

  updateRelationship: ({ code, ...input }: Relationship) =>
    api.patch(`/api/relationships/${code}`, input),

  listRates: () =>
    api.get<FuneralRate[]>("/api/funeral-rates").then((r) => r.data),

  createRate: (input: FuneralRateInput) =>
    api.post("/api/funeral-rates", input),

  updateRate: (id: number, input: FuneralRateInput) =>
    api.patch(`/api/funeral-rates/${id}`, input),
};
