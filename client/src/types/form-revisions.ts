export interface FormRevision {
  id: number;
  formCode: string;
  revisionNo: number;
  titleTh: string;
  effectiveDate: string;
}

export type FormRevisionInput = Omit<FormRevision, "id">;
