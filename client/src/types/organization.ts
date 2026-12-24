/** Companies and departments have a code; positions have an English name instead. */
export interface OrganizationUnit {
  id: number;
  code?: string;
  nameTh: string;
  nameEn?: string | null;
  isActive: boolean;
}

export type UnitKind = "companies" | "departments" | "positions";
export type UnitOf<K extends UnitKind> = K extends "positions"
  ? OrganizationUnit
  : OrganizationUnit & { code: string };
export type UnitInput = Omit<OrganizationUnit, "id">;
