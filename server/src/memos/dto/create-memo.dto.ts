import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsPositive,
  ValidateIf,
} from 'class-validator';
import {
  IsNullable,
  IsNullableText,
  IsText,
  IsTimeOnly,
} from '../../common/validators.js';
import { memos_urgency } from '../../generated/prisma/enums.js';

export class CreateMemoDto {
  @IsInt()
  @IsPositive()
  departmentId: number;

  @IsText(500)
  toText: string;

  @IsNullableText(500)
  ccText?: string | null;

  @IsText(300)
  subject: string;

  @IsEnum(memos_urgency)
  urgency: memos_urgency;

  @ValidateIf((dto: CreateMemoDto) => dto.urgency === 'OTHER')
  @IsText(200)
  urgencyOther?: string | null;

  @IsText(20_000)
  body: string;

  @IsBoolean()
  reqHandle: boolean;

  @IsBoolean()
  reqFile: boolean;

  @IsBoolean()
  reqApproval: boolean;

  @IsBoolean()
  reqComment: boolean;

  @IsBoolean()
  reqContact: boolean;

  @ValidateIf((dto: CreateMemoDto) => dto.reqContact)
  @IsTimeOnly()
  contactByTime?: string | null;

  @IsBoolean()
  reqReturn: boolean;

  @ValidateIf((dto: CreateMemoDto) => dto.reqReturn)
  @IsText(200)
  returnItem?: string | null;

  @IsBoolean()
  reqInform: boolean;

  @ValidateIf((dto: CreateMemoDto) => dto.reqInform)
  @IsISO8601({ strict: true })
  informByAt?: string | null;

  /** ถ้าสร้างเป็นรายงานการเยี่ยมไข้ จะผูกกับรายการเยี่ยมไข้นี้ให้ทันที */
  @IsNullable()
  @IsInt()
  @IsPositive()
  sickVisitId?: number | null;
}
