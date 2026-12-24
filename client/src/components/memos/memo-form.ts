import { fromDateTimeInput, toDateTimeInput } from "@/utils/date";
import { emptyToNull } from "@/utils/form";
import type { Memo, MemoCreateInput, MemoUrgency } from "@/types/memos";

/** Empty text fields are "" and times are in Thai local time. */
export interface MemoFormValues {
  departmentId: string;
  toText: string;
  ccText: string;
  subject: string;
  urgency: MemoUrgency;
  urgencyOther: string;
  body: string;
  reqHandle: boolean;
  reqFile: boolean;
  reqApproval: boolean;
  reqComment: boolean;
  reqContact: boolean;
  contactByTime: string;
  reqReturn: boolean;
  returnItem: string;
  reqInform: boolean;
  informByAt: string;
}

export function toFormValues(memo?: Memo): MemoFormValues {
  return {
    departmentId: memo?.department.id.toString() ?? "",
    toText: memo?.toText ?? "",
    ccText: memo?.ccText ?? "",
    subject: memo?.subject ?? "",
    urgency: memo?.urgency ?? "WITHIN_3_DAYS",
    urgencyOther: memo?.urgencyOther ?? "",
    body: memo?.body ?? "",
    reqHandle: memo?.reqHandle ?? false,
    reqFile: memo?.reqFile ?? false,
    reqApproval: memo?.reqApproval ?? false,
    reqComment: memo?.reqComment ?? false,
    reqContact: memo?.reqContact ?? false,
    contactByTime: memo?.contactByTime ?? "",
    reqReturn: memo?.reqReturn ?? false,
    returnItem: memo?.returnItem ?? "",
    reqInform: memo?.reqInform ?? false,
    informByAt: toDateTimeInput(memo?.informByAt ?? null),
  };
}

export function toMemoInput(
  values: MemoFormValues,
  sickVisitId: number | null,
): MemoCreateInput {
  return {
    ...values,
    departmentId: Number(values.departmentId),
    ccText: emptyToNull(values.ccText),
    urgencyOther:
      values.urgency === "OTHER" ? emptyToNull(values.urgencyOther) : null,
    contactByTime: values.reqContact ? values.contactByTime : null,
    returnItem: values.reqReturn ? emptyToNull(values.returnItem) : null,
    informByAt: values.reqInform ? fromDateTimeInput(values.informByAt) : null,
    sickVisitId,
  };
}
