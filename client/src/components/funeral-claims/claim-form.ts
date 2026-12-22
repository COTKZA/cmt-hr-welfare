import { today } from "@/utils/date";
import type { EmployeeSummary } from "@/types/common";
import type { FuneralClaim, FuneralClaimInput } from "@/types/funeral-claims";
import { SELF } from "@/types/funeral-claims";

export interface ClaimFormValues {
  notifiedDate: string;
  employee: EmployeeSummary | null;
  informantName: string;
  deceasedName: string;
  relationshipCode: string;
  deathDate: string;
  cremationDate: string;
  serviceUntilDate: string;
}

export function toFormValues(claim?: FuneralClaim): ClaimFormValues {
  return {
    notifiedDate: claim?.notifiedDate ?? today(),
    employee: claim?.employee ?? null,
    informantName: claim?.informantName ?? "",
    deceasedName: claim?.deceasedName ?? "",
    relationshipCode: claim?.relationship.code ?? "",
    deathDate: claim?.deathDate ?? "",
    cremationDate: claim?.cremationDate ?? "",
    serviceUntilDate: claim?.serviceUntilDate ?? "",
  };
}

export function toClaimInput(values: ClaimFormValues): FuneralClaimInput {
  return {
    notifiedDate: values.notifiedDate,
    employeeId: values.employee!.id,
    informantName:
      values.relationshipCode === SELF ? values.informantName : null,
    deceasedName: values.deceasedName,
    relationshipCode: values.relationshipCode,
    deathDate: values.deathDate,
    cremationDate: values.cremationDate || null,
    serviceUntilDate: values.serviceUntilDate,
  };
}
