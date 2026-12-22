import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

/** ไม่ส่งมาได้ แต่ห้ามเป็น null (IsOptional ปล่อย null ผ่านทุกเงื่อนไข) */
export const IsOmittable = () => ValidateIf((_, value) => value !== undefined);

/** ช่องที่เว้นว่างได้: ข้อความว่างถือเป็น null */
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
/** รหัส: ตัวอักษรอังกฤษ ตัวเลข - _ */
export const IsCode = (max: number) =>
  applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toUpperCase() : value,
    ),
    Matches(/^[A-Z0-9_-]+$/),
    MaxLength(max),
  );
