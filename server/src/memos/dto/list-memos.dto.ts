import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional } from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';

export const MEMO_STATUSES = [
  'WAITING_REVIEW',
  'WAITING_APPROVAL',
  'APPROVED',
] as const;
export type MemoStatus = (typeof MEMO_STATUSES)[number];

export class ListMemosDto extends ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearBe?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  departmentId?: number;

  @IsOptional()
  @IsIn(MEMO_STATUSES)
  status?: MemoStatus;
}
