import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { IsDateOnly, IsNullable } from '../../common/validators.js';
import { IsSignature } from '../../files/signature.js';

export class CreateUniformSurveyDto {
  @IsInt()
  @Min(2500)
  @Max(2700)
  surveyYearBe: number;

  @IsDateOnly()
  returnDueDate: string;

  @IsDateOnly()
  serviceCutoffDate: string;

  @IsInt()
  @Min(0)
  @Max(600)
  minServiceMonths: number;

  @IsInt()
  @Min(1)
  @Max(20)
  maxShirts: number;
}

export class UpdateUniformSurveyDto extends PartialType(
  CreateUniformSurveyDto,
  { skipNullProperties: false },
) {}

export const UNIFORM_RESPONSE_STATUSES = [
  'NOT_RESPONDED',
  'RESPONDED',
  'RECEIVED',
] as const;
export type UniformResponseStatus = (typeof UNIFORM_RESPONSE_STATUSES)[number];

export class ListEligibleEmployeesDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  departmentId?: number;

  @IsOptional()
  @IsIn(UNIFORM_RESPONSE_STATUSES)
  status?: UniformResponseStatus;
}

export class ResponseItemDto {
  @IsInt()
  @IsPositive()
  variantId: number;

  @IsInt()
  @IsPositive()
  @Max(20)
  quantity: number;
}

export class SaveUniformResponseDto {
  /** First column of the paper form, "เสื้อ Polo / Size". */
  @IsNullable()
  @IsInt()
  @IsPositive()
  poloSizeId?: number | null;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ArrayUnique((item: ResponseItemDto) => item.variantId)
  @ValidateNested({ each: true })
  @Type(() => ResponseItemDto)
  items: ResponseItemDto[];
}

export class ReceiveUniformDto {
  @IsSignature()
  signature: string;
}

export class PrintUniformSurveyDto {
  @Type(() => Number)
  @IsInt()
  departmentId: number;
}
