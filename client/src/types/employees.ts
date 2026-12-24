import type { NamedRef } from "./common";

/** ประจำ / ชั่วคราว */
export type EmployeeType = "PERMANENT" | "TEMPORARY";

export interface Employee {
  id: number;
  employeeCode: string;
  titlePrefix: string | null;
  firstName: string;
  lastName: string;
  name: string;
  company: NamedRef & { code: string };
  department: NamedRef;
  position: NamedRef | null;
  /** เลขน้อย = ตำแหน่งสูง */
  level: number | null;
  employeeType: EmployeeType;
  /** ว่างได้เฉพาะพนักงานชั่วคราว */
  hireDate: string | null;
  endDate: string | null;
  isActive: boolean;
}

export interface EmployeeInput {
  companyId: number;
  employeeCode: string;
  titlePrefix: string | null;
  firstName: string;
  lastName: string;
  departmentId: number;
  positionId: number | null;
  level: number | null;
  employeeType: EmployeeType;
  hireDate: string | null;
}

export interface WelfareHistoryEntry {
  type: "FUNERAL" | "SICK_VISIT" | "NEW_HIRE" | "UNIFORM";
  id: number;
  date: string;
  detail: string;
  amount: number | null;
  completed: boolean;
}
