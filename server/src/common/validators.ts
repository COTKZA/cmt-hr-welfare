import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

/** May be omitted but not null, unlike IsOptional, which skips validation for null. */
export const IsOmittable = () => ValidateIf((_, value) => value !== undefined);

/** Optional field; blank strings become null. */
export const IsNullable = () =>
  applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' && value.trim() === '' ? null : value,
    ),
    ValidateIf((_, value) => value !== undefined && value !== null),
  );

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const IsText = (max: number) =>
  applyDecorators(Transform(trim), IsString(), IsNotEmpty(), MaxLength(max));

export const IsNullableText = (max: number) =>
  applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim() || null : value,
    ),
    ValidateIf((_, value) => value !== undefined && value !== null),
    IsString(),
    MaxLength(max),
  );

export const IsDateOnly = () => Matches(/^\d{4}-\d{2}-\d{2}$/);
export const IsTimeOnly = () => Matches(/^([01]\d|2[0-3]):[0-5]\d$/);
export const IsCode = (max: number) =>
  applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toUpperCase() : value,
    ),
    Matches(/^[A-Z0-9_-]+$/),
    MaxLength(max),
  );
