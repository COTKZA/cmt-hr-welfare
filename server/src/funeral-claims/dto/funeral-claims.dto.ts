import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';
import {
  IsCode,
  IsDateOnly,
  IsNullable,
  IsText,
} from '../../common/validators.js';

/** พนักงานเสียชีวิตเอง */
export const SELF = 'SELF';

/** ใช้ทั้งสร้างและแก้ไข เพราะช่องขึ้นต่อกันตามความสัมพันธ์ จึงส่งครบทุกครั้ง */
export class SaveFuneralClaimDto {
  @IsDateOnly()
  notifiedDate: string;

  @IsInt()
  @IsPositive()
  employeeId: number;

  /** บังคับเมื่อพนักงานเสียชีวิตเอง */
  @ValidateIf((dto: SaveFuneralClaimDto) => dto.relationshipCode === SELF)
  @IsText(200)
  informantName?: string | null;

  @IsText(200)
  deceasedName: string;

  @IsCode(20)
  relationshipCode: string;

  @IsDateOnly()
  deathDate: string;

  @IsNullable()
  @IsDateOnly()
  cremationDate?: string | null;

  @IsDateOnly()
  serviceUntilDate: string;
}

export class EstimateBenefitDto {
  @Type(() => Number)
  @IsInt()
  employeeId: number;

  @IsCode(20)
  relationshipCode: string;

  @IsDateOnly()
  deathDate: string;

  @IsDateOnly()
  serviceUntilDate: string;
}

export class SettleFuneralClaimDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999)
  benefitAmount: number;
}

export class ListFuneralClaimsDto extends ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearBe?: number;

  @IsOptional()
  @IsIn(['WAITING_SETTLEMENT', 'SETTLED'])
  status?: 'WAITING_SETTLEMENT' | 'SETTLED';
}

export class PrintFuneralClaimsDto {
  @Type(() => Number)
  @IsInt()
  year: number;
}
