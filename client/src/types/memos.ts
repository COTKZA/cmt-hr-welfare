import type { EmployeeSummary, NamedRef } from "./common";
import type { FormRevision } from "./form-revisions";

export type MemoStatus = "WAITING_REVIEW" | "WAITING_APPROVAL" | "APPROVED";

export type MemoUrgency =
  | "WITHIN_6_DAYS"
  | "WITHIN_3_DAYS"
  | "WITHIN_1_DAY"
  | "WITHIN_HALF_DAY"
  | "IMMEDIATE"
  | "OTHER";

export interface MemoListItem {
  id: number;
  memoNo: string;
  department: NamedRef;
  subject: string;
  toText: string;
  urgency: MemoUrgency;
  urgencyOther: string | null;
  preparedBy: string;
  createdAt: string;
  status: MemoStatus;
}

export interface MemoResponse {
  id: number;
  relatedPersons: string | null;
  viaDirect: boolean;
  viaPhone: boolean;
  viaMeeting: boolean;
  viaMorningTalk: boolean;
  viaOther: string | null;
  informedAt: string | null;
  otherNote: string | null;
  handledBy: EmployeeSummary;
  handledPosition: string | null;
  handledDate: string;
  closedBy: string | null;
  closedPosition: string | null;
  closedDate: string | null;
}

export interface Memo extends MemoListItem {
  ccText: string | null;
  body: string;
  reqHandle: boolean;
  reqFile: boolean;
  reqApproval: boolean;
  reqComment: boolean;
  reqContact: boolean;
  contactByTime: string | null;
  reqReturn: boolean;
  returnItem: string | null;
  reqInform: boolean;
  informByAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  sickVisits: { id: number; visitDate: string }[];
  responses: MemoResponse[];
}

/** Fields editable after creation. The department is part of the memo number and cannot change. */
export interface MemoUpdateInput {
  toText: string;
  ccText: string | null;
  subject: string;
  urgency: MemoUrgency;
  urgencyOther: string | null;
  body: string;
  reqHandle: boolean;
  reqFile: boolean;
  reqApproval: boolean;
  reqComment: boolean;
  reqContact: boolean;
  contactByTime: string | null;
  reqReturn: boolean;
  returnItem: string | null;
  reqInform: boolean;
  informByAt: string | null;
}

export interface MemoCreateInput extends MemoUpdateInput {
  departmentId: number;
  sickVisitId: number | null;
}

export interface MemoResponseInput {
  relatedPersons: string | null;
  viaDirect: boolean;
  viaPhone: boolean;
  viaMeeting: boolean;
  viaMorningTalk: boolean;
  viaOther: string | null;
  informedAt: string | null;
  otherNote: string | null;
  handledById: number;
  handledDate: string;
}

export interface MemoPrint {
  memo: Memo;
  form: FormRevision | null;
}
