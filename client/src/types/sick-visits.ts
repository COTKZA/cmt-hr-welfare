import type { EmployeeSummary, NamedRef } from "./common";
import type { FormRevision } from "./form-revisions";

export type SickVisitStatus =
  "WAITING_APPROVAL" | "WAITING_RECEIPT" | "RECEIVED";

export interface SickVisit {
  id: number;
  employee: EmployeeSummary;
  department: NamedRef;
  visitDate: string;
  visitCost: number;
  /** ไม่มีช่องนี้เมื่อผู้ใช้ไม่มีสิทธิ์เห็นข้อมูลสุขภาพ */
  illnessCause?: string;
  approvedDate: string | null;
  approvedBy: string | null;
  receivedByName: string | null;
  receivedAt: string | null;
  signature: string | null;
  memo: { id: number; memoNo: string } | null;
  status: SickVisitStatus;
}

export interface SickVisitInput {
  employeeId: number;
  visitDate: string;
  visitCost: number;
  illnessCause: string;
}

export interface SickVisitPrint {
  form: FormRevision | null;
  rows: {
    id: number;
    firstName: string;
    lastName: string;
    departmentName: string;
    visitCost: number;
    visitDate: string;
    approvedDate: string | null;
    illnessCause?: string;
    receivedByName: string | null;
    signature: string | null;
  }[];
}
