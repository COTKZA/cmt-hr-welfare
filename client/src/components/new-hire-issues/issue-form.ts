import { today } from "@/utils/date";
import type { EmployeeSummary } from "@/types/common";
import type { NewHireIssue } from "@/types/new-hire-issues";

export interface IssueFormValues {
  issueDate: string;
  employee: EmployeeSummary | null;
  /** itemId ใช้กรองไซซ์ในหน้าจอเท่านั้น ส่งเฉพาะ variantId กับ quantity */
  items: { itemId: string; variantId: string; quantity: number }[];
}

export const emptyRow = { itemId: "", variantId: "", quantity: 1 };

export function toFormValues(
  issue: NewHireIssue | undefined,
  itemIdOf: (variantId: number) => number | undefined,
): IssueFormValues {
  return {
    issueDate: issue?.issueDate ?? today(),
    employee: issue?.employee ?? null,
    items: issue?.items.map((item) => ({
      itemId: itemIdOf(item.variantId)?.toString() ?? "",
      variantId: item.variantId.toString(),
      quantity: item.quantity,
    })) ?? [emptyRow],
  };
}
