import { Module } from '@nestjs/common';
import { FormRevisionsController } from './form-revisions.controller.js';
import { FormRevisionsPolicy } from './form-revisions.policy.js';
import { FormRevisionsService } from './form-revisions.service.js';

@Module({
  controllers: [FormRevisionsController],
  providers: [FormRevisionsService, FormRevisionsPolicy],
  exports: [FormRevisionsService],
})
export class FormRevisionsModule {}
