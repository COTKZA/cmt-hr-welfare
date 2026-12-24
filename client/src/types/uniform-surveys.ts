import type { EmployeeSummary } from "./common";
import type { FormRevision } from "./form-revisions";

export type UniformResponseStatus = "NOT_RESPONDED" | "RESPONDED" | "RECEIVED";

export interface UniformSurvey {
  id: number;
  surveyYearBe: number;
  returnDueDate: string;
  serviceCutoffDate: string;
  minServiceMonths: number;
  maxShirts: number;
}

export interface UniformSurveyListItem extends UniformSurvey {
  eligibleCount: number;
  respondedCount: number;
  receivedCount: number;
}

export type UniformSurveyInput = Omit<UniformSurvey, "id">;

export interface EligibleEmployee {
  employee: EmployeeSummary;
  departmentName: string;
  positionName: string | null;
  hireDate: string | null;
  response: {
    poloSize: { id: number; code: string } | null;
    respondedDate: string | null;
    receivedAt: string | null;
    signature: string | null;
    items: {
      variantId: number;
      itemCode: string;
      itemName: string;
      sizeCode: string;
      quantity: number;
    }[];
  } | null;
  status: UniformResponseStatus;
}

export interface UniformResponseInput {
  poloSizeId: number | null;
  items: { variantId: number; quantity: number }[];
}

export interface UniformSummaryRow {
  itemCode: string;
  itemName: string;
  sizes: Record<string, number>;
  total: number;
}

export interface UniformPrint {
  form: FormRevision | null;
  survey: UniformSurvey;
  departmentName: string;
  sizes: string[];
  rows: {
    id: number;
    employeeName: string;
    positionName: string | null;
    poloSize: string | null;
    quantities: Record<string, (number | null)[]>;
    totalQuantity: number;
    signature: string | null;
  }[];
}
