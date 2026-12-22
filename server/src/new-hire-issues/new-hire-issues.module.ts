import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module.js';
import { FormRevisionsModule } from '../form-revisions/form-revisions.module.js';
import { NewHireIssuesController } from './new-hire-issues.controller.js';
import { NewHireIssuesPolicy } from './new-hire-issues.policy.js';
import { NewHireIssuesRepository } from './new-hire-issues.repository.js';
import { NewHireIssuesService } from './new-hire-issues.service.js';

@Module({
  imports: [FilesModule, FormRevisionsModule],
  controllers: [NewHireIssuesController],
  providers: [
    NewHireIssuesService,
    NewHireIssuesRepository,
    NewHireIssuesPolicy,
  ],
})
export class NewHireIssuesModule {}
