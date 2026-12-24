import { IsBoolean, IsInt, IsISO8601, IsPositive } from 'class-validator';
import {
  IsDateOnly,
  IsNullable,
  IsNullableText,
} from '../../common/validators.js';

export class SaveMemoResponseDto {
  @IsNullableText(1000)
  relatedPersons?: string | null;

  @IsBoolean()
  viaDirect: boolean;

  @IsBoolean()
  viaPhone: boolean;

  @IsBoolean()
  viaMeeting: boolean;

  @IsBoolean()
  viaMorningTalk: boolean;

  @IsNullableText(200)
  viaOther?: string | null;

  @IsNullable()
  @IsISO8601({ strict: true })
  informedAt?: string | null;

  @IsNullableText(1000)
  otherNote?: string | null;

  /** References an employee, who may not have a user account. */
  @IsInt()
  @IsPositive()
  handledById: number;

  @IsDateOnly()
  handledDate: string;
}

export class CloseMemoResponseDto {
  @IsNullable()
  @IsInt()
  @IsPositive()
  positionId?: number | null;
}
