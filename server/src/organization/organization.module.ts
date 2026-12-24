import { Module } from '@nestjs/common';
import {
  CompaniesController,
  DepartmentsController,
  PositionsController,
} from './organization.controller.js';
import { OrganizationPolicy } from './organization.policy.js';
import { OrganizationRepository } from './organization.repository.js';
import { OrganizationService } from './organization.service.js';

@Module({
  controllers: [
    CompaniesController,
    DepartmentsController,
    PositionsController,
  ],
  providers: [OrganizationService, OrganizationRepository, OrganizationPolicy],
})
export class OrganizationModule {}
