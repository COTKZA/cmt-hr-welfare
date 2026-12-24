import { fromDbDate, fromDbDateOrNull, fromDbTime } from '../common/dates.js';
import { toEmployeeSummary } from '../common/names.js';
import type { memos } from '../generated/prisma/client.js';
import type { MemoStatus } from './dto/list-memos.dto.js';
import type {
  MemoListRow,
  MemoResponseRow,
  MemoRow,
} from './memos.repository.js';

/** Same format as v_fr_ga_004: department-year-sequence (3 digits). */
export function memoNo(
  departmentCode: string,
  memo: Pick<memos, 'memo_year_be' | 'seq_no'>,
): string {
  return `${departmentCode}-${memo.memo_year_be}-${String(memo.seq_no).padStart(3, '0')}`;
}

export function memoStatus(
  memo: Pick<memos, 'reviewed_at' | 'approved_at'>,
): MemoStatus {
  if (memo.approved_at) return 'APPROVED';
  return memo.reviewed_at ? 'WAITING_APPROVAL' : 'WAITING_REVIEW';
}

export function toMemoListItem(row: MemoListRow) {
  return {
    id: row.id,
    memoNo: memoNo(row.departments.code, row),
    department: { id: row.departments.id, nameTh: row.departments.name_th },
    subject: row.subject,
    toText: row.to_text,
    urgency: row.urgency,
    urgencyOther: row.urgency_other,
    preparedBy: row.users_memos_prepared_byTousers.full_name,
    createdAt: row.created_at.toISOString(),
    status: memoStatus(row),
  };
}

export function toMemoDetail(row: MemoRow) {
  return {
    ...toMemoListItem(row),
    ccText: row.cc_text,
    body: row.body,
    reqHandle: row.req_handle,
    reqFile: row.req_file,
    reqApproval: row.req_approval,
    reqComment: row.req_comment,
    reqContact: row.req_contact,
    contactByTime: row.contact_by_time && fromDbTime(row.contact_by_time),
    reqReturn: row.req_return,
    returnItem: row.return_item,
    reqInform: row.req_inform,
    informByAt: row.inform_by_at?.toISOString() ?? null,
    reviewedBy: row.users_memos_reviewed_byTousers?.full_name ?? null,
    reviewedAt: row.reviewed_at?.toISOString() ?? null,
    approvedBy: row.users_memos_approved_byTousers?.full_name ?? null,
    approvedAt: row.approved_at?.toISOString() ?? null,
    sickVisits: row.sick_visits.map((visit) => ({
      id: visit.id,
      visitDate: fromDbDate(visit.visit_date),
    })),
    responses: row.memo_responses.map(toMemoResponse),
  };
}

function toMemoResponse(row: MemoResponseRow) {
  return {
    id: row.id,
    relatedPersons: row.related_persons,
    viaDirect: row.via_direct,
    viaPhone: row.via_phone,
    viaMeeting: row.via_meeting,
    viaMorningTalk: row.via_morning_talk,
    viaOther: row.via_other,
    informedAt: row.informed_at?.toISOString() ?? null,
    otherNote: row.other_note,
    handledBy: toEmployeeSummary(row.employees),
    handledPosition:
      row.positions_memo_responses_handled_position_idTopositions?.name_th ??
      null,
    handledDate: fromDbDate(row.handled_date),
    closedBy: row.users?.full_name ?? null,
    closedPosition:
      row.positions_memo_responses_closed_position_idTopositions?.name_th ??
      null,
    closedDate: fromDbDateOrNull(row.closed_date),
  };
}
