import { BadRequestException } from '@nestjs/common';

/** ข้อความวันที่ใน API เป็น 'YYYY-MM-DD' (ค.ศ.) เสมอ คอลัมน์ DATE ใช้เที่ยงคืน UTC */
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

/** คอลัมน์ TIME เก็บเป็นวันที่ 1970-01-01 ใน Prisma */
export function toDbTime(value: string): Date {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

export function fromDbTime(date: Date): string {
  return date.toISOString().slice(11, 16);
}

/** วันนี้ตามเวลาไทย ไม่ว่าเครื่อง server จะตั้งเขตเวลาใด */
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

/** จำนวนเดือนเต็ม ให้ผลตรงกับ TIMESTAMPDIFF(MONTH, from, to) ของ MySQL */
export function fullMonthsBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return (ty - fy) * 12 + (tm - fm) - (td < fd ? 1 : 0);
}
