import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { PrismaErrorFilter } from './common/prisma-error.filter.js';
import type { Env } from './config/env.js';

/** ตั้งค่าที่ main.ts และ e2e test ใช้ร่วมกัน */
export function configureApp(app: NestExpressApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const frontendUrl: string = config.get('FRONTEND_URL');

  app.set('trust proxy', config.get('TRUST_PROXY'));
  app.setGlobalPrefix('api', { exclude: ['health'] });
  // ลายเซ็นส่งมาเป็น PNG ใน JSON จึงใหญ่กว่าค่าเริ่มต้น 100 kB ได้
  app.useBodyParser('json', { limit: '500kb' });
  app.enableCors({ origin: frontendUrl, credentials: true });
  app.enableCsrfProtection({ trustedOrigins: [frontendUrl] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(
    new PrismaErrorFilter(app.get(HttpAdapterHost).httpAdapter),
  );
  app.enableShutdownHooks();
}
