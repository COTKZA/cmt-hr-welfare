import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class ListQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function toPage<T>(
  items: T[],
  total: number,
  query: ListQueryDto,
): Page<T> {
  return { items, total, page: query.page, pageSize: query.pageSize };
}

export function pageArgs(query: ListQueryDto) {
  return { skip: (query.page - 1) * query.pageSize, take: query.pageSize };
}
