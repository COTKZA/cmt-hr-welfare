import { Module } from '@nestjs/common';
import { FormRevisionsModule } from '../form-revisions/form-revisions.module.js';
import { MemosController } from './memos.controller.js';
import { MemosPolicy } from './memos.policy.js';
import { MemosRepository } from './memos.repository.js';
import { MemosService } from './memos.service.js';

@Module({
  imports: [FormRevisionsModule],
  controllers: [MemosController],
  providers: [MemosService, MemosRepository, MemosPolicy],
})
export class MemosModule {}
