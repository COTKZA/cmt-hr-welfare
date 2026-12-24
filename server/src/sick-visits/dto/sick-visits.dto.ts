import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';
import { IsDateOnly, IsNullable, IsText } from '../../common/validators.js';
import { IsSignature } from '../../files/signature.js';

export class CreateSickVisitDto {
  @IsInt()
  @IsPositive()
  employeeId: number;

  @IsDateOnly()
  visitDate: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999)
  visitCost: number;

  @IsText(500)
  illnessCause: string;
}

export class UpdateSickVisitDto extends PartialType(CreateSickVisitDto, {
  skipNullProperties: false,
}) {}

export const SICK_VISIT_STATUSES = [
  'WAITING_APPROVAL',
  'WAITING_RECEIPT',
  'RECEIVED',
] as const;
export type SickVisitStatus = (typeof SICK_VISIT_STATUSES)[number];

export class ListSickVisitsDto extends ListQueryDto {
  @IsOptional()
  @IsDateOnly()
  from?: string;

  @IsOptional()
  @IsDateOnly()
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  departmentId?: number;

  @IsOptional()
  @IsIn(SICK_VISIT_STATUSES)
  status?: SickVisitStatus;
}

export class ApproveSickVisitDto {
  @IsDateOnly()
  approvedDate: string;
}

export class ReceiveSickVisitDto {
  /** Free text, because the receiver may be a relative. */
  @IsText(200)
  receivedByName: string;

  @IsSignature()
  signature: string;
}

export class LinkMemoDto {
  /** `null` unlinks the memo. */
  @IsNullable()
  @IsInt()
  @IsPositive()
  memoId: number | null;
}

export class PrintSickVisitsDto {
  @IsDateOnly()
  from: string;

  @IsDateOnly()
  to: string;
}
