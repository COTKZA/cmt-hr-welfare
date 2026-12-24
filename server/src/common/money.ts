import type { Prisma } from '../generated/prisma/client.js';

/** DECIMAL(10,2) fits a JavaScript number without losing precision. */
export function toMoney(value: Prisma.Decimal): number {
  return value.toNumber();
}

export function toMoneyOrNull(value: Prisma.Decimal | null): number | null {
  return value && value.toNumber();
}
