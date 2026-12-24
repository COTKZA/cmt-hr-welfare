import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module.js';
import { FormRevisionsModule } from '../form-revisions/form-revisions.module.js';
import { SickVisitsController } from './sick-visits.controller.js';
import { SickVisitsPolicy } from './sick-visits.policy.js';
import { SickVisitsRepository } from './sick-visits.repository.js';
import { SickVisitsService } from './sick-visits.service.js';

@Module({
  imports: [FilesModule, FormRevisionsModule],
  controllers: [SickVisitsController],
  providers: [SickVisitsService, SickVisitsRepository, SickVisitsPolicy],
})
export class SickVisitsModule {}
