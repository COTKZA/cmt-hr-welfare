import type { EmployeeSummary, NamedRef } from "./common";
import type { FormRevision } from "./form-revisions";

/** Relationship code used when the employee is the deceased. */
export const SELF = "SELF";

export type FuneralClaimStatus = "WAITING_SETTLEMENT" | "SETTLED";

export interface FuneralClaim {
  id: number;
  claimYearBe: number;
  seqNo: number;
  notifiedDate: string;
  employee: EmployeeSummary;
  informantName: string | null;
  deceasedName: string;
  relationship: { code: string; nameTh: string };
  deathDate: string;
  cremationDate: string | null;
  hireDate: string;
  serviceUntilDate: string;
  serviceMonths: number;
  benefitAmount: number | null;
  status: FuneralClaimStatus;
}

export interface FuneralClaimDetail extends FuneralClaim {
  suggestedAmount: number | null;
}

export interface FuneralClaimInput {
  notifiedDate: string;
  employeeId: number;
  informantName: string | null;
  deceasedName: string;
  relationshipCode: string;
  deathDate: string;
  cremationDate: string | null;
  serviceUntilDate: string;
}

export interface EstimateQuery {
  employeeId: number;
  relationshipCode: string;
  deathDate: string;
  serviceUntilDate: string;
}

export interface BenefitEstimate {
  hireDate: string;
  serviceMonths: number | null;
  suggestedAmount: number | null;
}

export interface Relationship {
  code: string;
  nameTh: string;
  sortOrder: number;
  isActive: boolean;
}

export interface FuneralRate {
  id: number;
  relationship: { code: string; nameTh: string };
  /** `null` applies to every company without its own rates. */
  company: (NamedRef & { code: string }) | null;
  /** Both `null` means all levels. */
  minLevel: number | null;
  maxLevel: number | null;
  minServiceMonths: number;
  maxServiceMonths: number | null;
  amount: number;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export interface FuneralRateInput {
  relationshipCode: string;
  companyId: number | null;
  minLevel: number | null;
  maxLevel: number | null;
  minServiceMonths: number;
  maxServiceMonths: number | null;
  amount: number;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export interface FuneralPrint {
  form: FormRevision | null;
  rows: {
    seqNo: number;
    notifiedDate: string;
    employeeOrInformant: string;
    deceasedName: string;
    relationshipName: string;
    deathDate: string;
    cremationDate: string | null;
    hireDate: string;
    serviceText: string;
    benefitAmount: number | null;
  }[];
}
