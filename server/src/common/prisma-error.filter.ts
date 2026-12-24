import {
  ArgumentsHost,
  Catch,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

/** แปลงข้อผิดพลาดจากฐานข้อมูลที่เกิดจากข้อมูลของผู้ใช้ให้เป็น 404/409 ที่เหลือเป็น 500 */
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
