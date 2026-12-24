import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';

/** ให้ Docker ตรวจว่า server พร้อมใช้งาน อยู่นอก /api จึงเรียกผ่าน nginx ไม่ได้ */
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Public()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      this.logger.error('Database is unreachable', error);
      throw new ServiceUnavailableException();
    }
    return { status: 'ok' };
  }
}
