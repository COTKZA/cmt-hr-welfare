import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { validateEnv } from './config/env.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { EmployeesModule } from './employees/employees.module.js';
import { FilesModule } from './files/files.module.js';
import { FormRevisionsModule } from './form-revisions/form-revisions.module.js';
import { FuneralClaimsModule } from './funeral-claims/funeral-claims.module.js';
import { HealthModule } from './health/health.module.js';
import { MemosModule } from './memos/memos.module.js';
import { NewHireIssuesModule } from './new-hire-issues/new-hire-issues.module.js';
import { ObserveModule } from './observe.js';
import { OrganizationModule } from './organization/organization.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SickVisitsModule } from './sick-visits/sick-visits.module.js';
import { UniformSurveysModule } from './uniform-surveys/uniform-surveys.module.js';
import { WelfareItemsModule } from './welfare-items/welfare-items.module.js';

@Module({
  imports: [
    // เริ่มส่งข้อมูลเมื่อรัน `npx @nestjs/observe link` และมี key ใน .env แล้วเท่านั้น
    ObserveModule.forRootAsync({
      useFactory: () => ({
        enabled: Boolean(process.env.OBSERVE_APP_KEY),
        appKey: process.env.OBSERVE_APP_KEY ?? '',
        appSecret: process.env.OBSERVE_APP_SECRET ?? '',
        serviceId: 'server',
      }),
    }),
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    AuthModule,
    FilesModule,
    OrganizationModule,
    EmployeesModule,
    WelfareItemsModule,
    FormRevisionsModule,
    MemosModule,
    SickVisitsModule,
    FuneralClaimsModule,
    NewHireIssuesModule,
    UniformSurveysModule,
    DashboardModule,
    HealthModule,
  ],
})
export class AppModule {}
