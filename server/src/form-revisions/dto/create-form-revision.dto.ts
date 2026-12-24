import { IsIn, IsInt, Max, Min } from 'class-validator';
import { IsDateOnly, IsText } from '../../common/validators.js';

export const FORM_CODES = [
  'FR-WL-002',
  'FR-WL-003',
  'FR-WL-007',
  'FR-WL-011',
  'FR-GA-004',
] as const;

export type FormCode = (typeof FORM_CODES)[number];

export class CreateFormRevisionDto {
  @IsIn(FORM_CODES)
  formCode: FormCode;

  @IsInt()
  @Min(0)
  @Max(999)
  revisionNo: number;

  @IsText(200)
  titleTh: string;

  @IsDateOnly()
  effectiveDate: string;
}
