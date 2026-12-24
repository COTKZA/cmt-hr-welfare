import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsPositive } from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';
import {
  IsDateOnly,
  IsNullable,
  IsNullableText,
  IsText,
} from '../../common/validators.js';

export class CreateEmployeeDto {
  @IsInt()
  @IsPositive()
  companyId: number;

  @IsText(20)
  employeeCode: string;

  @IsNullableText(30)
  titlePrefix?: string | null;

  @IsText(100)
  firstName: string;

  @IsText(100)
  lastName: string;

  @IsInt()
  @IsPositive()
  departmentId: number;

  @IsNullable()
  @IsInt()
  @IsPositive()
  positionId?: number | null;

  @IsDateOnly()
  hireDate: string;

  /** วันพ้นสภาพ null = ยังทำงานอยู่ */
  @IsNullable()
  @IsDateOnly()
  endDate?: string | null;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto, {
  skipNullProperties: false,
}) {}

export class ListEmployeesDto extends ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  companyId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  departmentId?: number;

  @IsIn(['ACTIVE', 'LEFT', 'ALL'])
  status: 'ACTIVE' | 'LEFT' | 'ALL' = 'ACTIVE';
}
