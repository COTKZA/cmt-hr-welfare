import type {
  OrganizationUnit,
  UnitInput,
  UnitKind,
} from "@/types/organization";
import { api } from "@/lib/api";

export const organizationService = {
  list: (kind: UnitKind) =>
    api.get<OrganizationUnit[]>(`/api/${kind}`).then((r) => r.data),

  create: (kind: UnitKind, input: UnitInput) => api.post(`/api/${kind}`, input),

  update: (kind: UnitKind, id: number, input: UnitInput) =>
    api.patch(`/api/${kind}/${id}`, input),
};
