import { BadRequestException } from '@nestjs/common';

/** API dates are 'YYYY-MM-DD' in the Common Era. DATE columns map to midnight UTC. */
export function toDbDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || fromDbDate(date) !== value) {
    throw new BadRequestException(`วันที่ไม่ถูกต้อง: ${value}`);
  }
  return date;
}

export function toDbDateOrNull(value: string | null | undefined): Date | null {
  return value ? toDbDate(value) : null;
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fromDbDateOrNull(date: Date | null): string | null {
  return date && fromDbDate(date);
}

/** Prisma maps TIME columns to 1970-01-01. */
export function toDbTime(value: string): Date {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

export function fromDbTime(date: Date): string {
  return date.toISOString().slice(11, 16);
}

/** Today in Thailand, regardless of the server's time zone. */
export function today(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function toBuddhistYear(date: string): number {
  return Number(date.slice(0, 4)) + 543;
}

/** Full months, matching MySQL's TIMESTAMPDIFF(MONTH, from, to). */
export function fullMonthsBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return (ty - fy) * 12 + (tm - fm) - (td < fd ? 1 : 0);
}
