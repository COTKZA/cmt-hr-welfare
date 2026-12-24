import type { Role } from "@/types/auth";
import type { EmployeeType } from "@/types/employees";
import type { FuneralClaimStatus } from "@/types/funeral-claims";
import type { MemoStatus, MemoUrgency } from "@/types/memos";
import type { NewHireIssueStatus } from "@/types/new-hire-issues";
import type { SickVisitStatus } from "@/types/sick-visits";
import type { UniformResponseStatus } from "@/types/uniform-surveys";

/** warning = รอขั้นแรก, info = ผ่านมาแล้วบางขั้น, success = จบแล้ว */
export type Tone = "success" | "warning" | "info" | "neutral";
export interface StatusLabel {
  label: string;
  tone: Tone;
}

export const memoStatus: Record<MemoStatus, StatusLabel> = {
  WAITING_REVIEW: { label: "รอทบทวน", tone: "warning" },
  WAITING_APPROVAL: { label: "รออนุมัติ", tone: "info" },
  APPROVED: { label: "อนุมัติแล้ว", tone: "success" },
};

export const sickVisitStatus: Record<SickVisitStatus, StatusLabel> = {
  WAITING_APPROVAL: { label: "รออนุมัติ", tone: "warning" },
  WAITING_RECEIPT: { label: "รอรับของ", tone: "info" },
  RECEIVED: { label: "รับแล้ว", tone: "success" },
};

export const funeralClaimStatus: Record<FuneralClaimStatus, StatusLabel> = {
  WAITING_SETTLEMENT: { label: "รอสรุปเงิน", tone: "warning" },
  SETTLED: { label: "สรุปแล้ว", tone: "success" },
};

export const newHireIssueStatus: Record<NewHireIssueStatus, StatusLabel> = {
  WAITING_RECEIPT: { label: "รอรับของ", tone: "warning" },
  RECEIVED: { label: "รับแล้ว", tone: "success" },
};

export const uniformResponseStatus: Record<UniformResponseStatus, StatusLabel> =
  {
    NOT_RESPONDED: { label: "ยังไม่ตอบ", tone: "neutral" },
    RESPONDED: { label: "ตอบแล้ว", tone: "info" },
    RECEIVED: { label: "รับเสื้อแล้ว", tone: "success" },
  };

export const activeStatus = (isActive: boolean): StatusLabel =>
  isActive
    ? { label: "ใช้งาน", tone: "success" }
    : { label: "ปิดใช้งาน", tone: "neutral" };

export const employmentStatus = (isActive: boolean): StatusLabel =>
  isActive
    ? { label: "ทำงานอยู่", tone: "success" }
    : { label: "พ้นสภาพ", tone: "neutral" };

export const employeeTypeLabels: Record<EmployeeType, string> = {
  PERMANENT: "ประจำ",
  TEMPORARY: "ชั่วคราว",
};

export const employeeTypeOptions = Object.entries(employeeTypeLabels).map(
  ([value, label]) => ({ value, label }),
);

export const urgencyLabels: Record<MemoUrgency, string> = {
  WITHIN_6_DAYS: "ไม่เกิน 6 วันทำการ",
  WITHIN_3_DAYS: "ไม่เกิน 3 วันทำการ",
  WITHIN_1_DAY: "ไม่เกิน 1 วันทำการ",
  WITHIN_HALF_DAY: "ไม่เกิน 1/2 วันทำการ",
  IMMEDIATE: "ทันทีที่ได้รับ",
  OTHER: "อื่นๆ",
};

export const roleLabels: Record<Role, string> = {
  admin: "ผู้ดูแลระบบ",
  hr: "ฝ่ายบุคคล",
  ceo: "ผู้บริหาร",
};

/** แปลงป้ายสถานะเป็นตัวเลือกของช่องกรอง */
export function toOptions(labels: Record<string, StatusLabel>) {
  return Object.entries(labels).map(([value, { label }]) => ({ value, label }));
}
