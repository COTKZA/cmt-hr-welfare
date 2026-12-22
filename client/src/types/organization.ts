/** บริษัท แผนก และตำแหน่งมีช่องเหมือนกัน */
export interface OrganizationUnit {
  id: number;
  code: string;
  nameTh: string;
  isActive: boolean;
}

export type UnitKind = "companies" | "departments" | "positions";
export type UnitInput = Omit<OrganizationUnit, "id">;
