import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsPositive,
  Max,
  Min,
} from 'class-validator';
import {
  IsCode,
  IsDateOnly,
  IsNullable,
  IsOmittable,
  IsText,
} from '../../common/validators.js';

export class CreateRelationshipDto {
  @IsCode(20)
  code: string;

  @IsText(100)
  nameTh: string;

  @IsOmittable()
  @IsInt()
  @Min(0)
  @Max(999)
  sortOrder?: number;

  @IsOmittable()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateRelationshipDto extends PartialType(
  OmitType(CreateRelationshipDto, ['code']),
  { skipNullProperties: false },
) {}

export class SaveFuneralRateDto {
  @IsCode(20)
  relationshipCode: string;

  /** `null` applies to every company without its own rates. */
  @IsNullable()
  @IsInt()
  @IsPositive()
  companyId?: number | null;

  /** Inclusive range of employee levels. Both `null` means all levels. */
  @IsNullable()
  @IsInt()
  @Min(1)
  @Max(99)
  minLevel?: number | null;

  @IsNullable()
  @IsInt()
  @Min(1)
  @Max(99)
  maxLevel?: number | null;

  @IsInt()
  @Min(0)
  @Max(1200)
  minServiceMonths: number;

  /** Exclusive upper bound in months; `null` for no limit. */
  @IsNullable()
  @IsInt()
  @Min(1)
  @Max(1200)
  maxServiceMonths?: number | null;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999)
  amount: number;

  @IsDateOnly()
  effectiveFrom: string;

  @IsNullable()
  @IsDateOnly()
  effectiveTo?: string | null;
}
