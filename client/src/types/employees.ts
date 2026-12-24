import type { NamedRef } from "./common";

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
  hireDate: string;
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
  hireDate: string;
}

export interface WelfareHistoryEntry {
  type: "FUNERAL" | "SICK_VISIT" | "NEW_HIRE" | "UNIFORM";
  id: number;
  date: string;
  detail: string;
  amount: number | null;
  completed: boolean;
}
