import type { Prisma } from '../generated/prisma/client.js';

/** DECIMAL(10,2) อยู่ในช่วงที่ number เก็บได้ตรง จึงส่งออกเป็นตัวเลข */
export function toMoney(value: Prisma.Decimal): number {
  return value.toNumber();
}

export function toMoneyOrNull(value: Prisma.Decimal | null): number | null {
  return value && value.toNumber();
}
