import { ConflictException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

const MAX_ATTEMPTS = 5;

export function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

/**
 * ออกเลขที่เอกสารลำดับถัดไปแล้วบันทึก ถ้ามีคนออกเลขเดียวกันไปก่อน
 * (ชน UNIQUE) จะอ่านเลขล่าสุดแล้วลองใหม่
 */
export async function createWithNextNumber<T>(
  readLast: () => Promise<number | null>,
  create: (seqNo: number) => Promise<T>,
): Promise<T> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const seqNo = ((await readLast()) ?? 0) + 1;
    try {
      return await create(seqNo);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new ConflictException('ออกเลขที่เอกสารไม่สำเร็จ กรุณาบันทึกอีกครั้ง');
}
