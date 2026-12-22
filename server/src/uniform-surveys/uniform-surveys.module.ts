import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module.js';
import { FormRevisionsModule } from '../form-revisions/form-revisions.module.js';
import { UniformSurveysController } from './uniform-surveys.controller.js';
import { UniformSurveysPolicy } from './uniform-surveys.policy.js';
import { UniformSurveysRepository } from './uniform-surveys.repository.js';
import { UniformSurveysService } from './uniform-surveys.service.js';

@Module({
  imports: [FilesModule, FormRevisionsModule],
  controllers: [UniformSurveysController],
  providers: [
    UniformSurveysService,
    UniformSurveysRepository,
    UniformSurveysPolicy,
  ],
})
export class UniformSurveysModule {}
