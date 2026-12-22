import type { EmployeeSummary, NamedRef } from "./common";
import type { FormRevision } from "./form-revisions";
import type { ItemCategory } from "./welfare-items";

export type NewHireIssueStatus = "WAITING_RECEIPT" | "RECEIVED";

export interface NewHireIssue {
  id: number;
  issueDate: string;
  employee: EmployeeSummary;
  department: NamedRef;
  position: NamedRef | null;
  items: {
    variantId: number;
    itemName: string;
    category: ItemCategory;
    sizeCode: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  shirtQuantity: number;
  bottleQuantity: number;
  totalPrice: number;
  receivedAt: string | null;
  signature: string | null;
  status: NewHireIssueStatus;
}

export interface NewHireIssueInput {
  issueDate: string;
  employeeId: number;
  items: { variantId: number; quantity: number }[];
}

export interface NewHirePrint {
  form: FormRevision | null;
  rows: {
    id: number;
    employeeCode: string;
    employeeName: string;
    positionName: string | null;
    departmentName: string;
    sizes: Record<string, string | null>;
    shirtQuantity: number;
    bottleQuantity: number;
    totalPrice: number;
    signature: string | null;
  }[];
}
