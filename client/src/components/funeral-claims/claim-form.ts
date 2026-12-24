import { today } from "@/utils/date";
import type { EmployeeSummary } from "@/types/common";
import type { FuneralClaim, FuneralClaimInput } from "@/types/funeral-claims";
import { SELF } from "@/types/funeral-claims";

export interface ClaimFormValues {
  notifiedDate: string;
  employee: EmployeeSummary | null;
  informantName: string;
  /** Unused when the employee is the deceased. */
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
    deceasedName:
      claim && claim.relationship.code !== SELF ? claim.deceasedName : "",
    relationshipCode: claim?.relationship.code ?? "",
    deathDate: claim?.deathDate ?? "",
    cremationDate: claim?.cremationDate ?? "",
    serviceUntilDate: claim?.serviceUntilDate ?? "",
  };
}

export function toClaimInput(values: ClaimFormValues): FuneralClaimInput {
  const employee = values.employee!;
  const isSelf = values.relationshipCode === SELF;
  return {
    notifiedDate: values.notifiedDate,
    employeeId: employee.id,
    informantName: isSelf ? values.informantName : null,
    // When the employee is the deceased, their own name is used.
    deceasedName: isSelf ? employee.name : values.deceasedName,
    relationshipCode: values.relationshipCode,
    deathDate: values.deathDate,
    cremationDate: values.cremationDate || null,
    serviceUntilDate: values.serviceUntilDate,
  };
}
