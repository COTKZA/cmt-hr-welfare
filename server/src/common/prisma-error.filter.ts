import {
  ArgumentsHost,
  Catch,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

/** Maps database errors caused by user input to 404 or 409; the rest stay 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaErrorFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    super.catch(this.translate(error), host);
  }

  private translate(error: Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return new ConflictException('มีข้อมูลนี้อยู่แล้ว');
      case 'P2003':
        return new ConflictException(
          'ข้อมูลนี้เชื่อมกับรายการอื่นอยู่ หรืออ้างถึงข้อมูลที่ไม่มีในระบบ',
        );
      case 'P2025':
        return new NotFoundException('ไม่พบข้อมูล');
      default:
        return error;
    }
  }
}
