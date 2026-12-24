import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsEnum, IsInt, IsNumber, Max, Min } from 'class-validator';
import {
  IsCode,
  IsNullable,
  IsOmittable,
  IsText,
} from '../../common/validators.js';
import { welfare_items_category } from '../../generated/prisma/enums.js';

export class CreateWelfareItemDto {
  @IsCode(20)
  code: string;

  @IsText(100)
  nameTh: string;

  @IsEnum(welfare_items_category)
  category: welfare_items_category;

  @IsOmittable()
  @IsInt()
  @Min(0)
  @Max(999)
  sortOrder?: number;

  @IsOmittable()
  @IsBoolean()
  isActive?: boolean;
}

/**
 * Printed forms depend on the code, and the category determines the sizes, so
 * neither can change.
 */
export class UpdateWelfareItemDto extends PartialType(
  OmitType(CreateWelfareItemDto, ['code', 'category']),
  { skipNullProperties: false },
) {}

export class UpdateItemVariantDto {
  /** `null` when no price is set. */
  @IsNullable()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999)
  currentPrice?: number | null;

  @IsOmittable()
  @IsBoolean()
  isActive?: boolean;
}
