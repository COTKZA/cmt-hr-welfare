import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';
import {
  IsDateOnly,
  IsNullable,
  IsNullableText,
  IsOmittable,
  IsText,
} from '../../common/validators.js';
import { employees_employee_type } from '../../generated/prisma/enums.js';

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

  /** Lower is more senior. Determines the funeral benefit rate. */
  @IsNullable()
  @IsInt()
  @Min(1)
  @Max(99)
  level?: number | null;

  /** Defaults to PERMANENT. */
  @IsOmittable()
  @IsEnum(employees_employee_type)
  employeeType?: employees_employee_type;

  /** Required for permanent employees. */
  @IsNullable()
  @IsDateOnly()
  hireDate?: string | null;

  /** Date employment ends; `null` while employed. */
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

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  positionId?: number;

  @IsOptional()
  @IsEnum(employees_employee_type)
  employeeType?: employees_employee_type;

  @IsIn(['ACTIVE', 'LEFT', 'ALL'])
  status: 'ACTIVE' | 'LEFT' | 'ALL' = 'ACTIVE';
}
