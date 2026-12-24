import type { UnitInput, UnitKind, UnitOf } from "@/types/organization";
import { api } from "@/lib/api";

export const organizationService = {
  list: <K extends UnitKind>(kind: K) =>
    api.get<UnitOf<K>[]>(`/api/${kind}`).then((r) => r.data),

  create: (kind: UnitKind, input: UnitInput) => api.post(`/api/${kind}`, input),

  update: (kind: UnitKind, id: number, input: UnitInput) =>
    api.patch(`/api/${kind}/${id}`, input),
};
