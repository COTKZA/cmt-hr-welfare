import { Body, Controller, Get, Post } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { CreateFormRevisionDto } from './dto/create-form-revision.dto.js';
import { FormRevisionsPolicy } from './form-revisions.policy.js';
import { FormRevisionsService } from './form-revisions.service.js';

@Controller('form-revisions')
export class FormRevisionsController {
  constructor(private readonly formRevisions: FormRevisionsService) {}

  @Get()
  @Can(FormRevisionsPolicy, 'view')
  list() {
    return this.formRevisions.list();
  }

  @Post()
  @Can(FormRevisionsPolicy, 'manage')
  create(@Body() dto: CreateFormRevisionDto) {
    return this.formRevisions.create(dto);
  }
}
