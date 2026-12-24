import { Module } from '@nestjs/common';
import { EmployeesController } from './employees.controller.js';
import { EmployeesPolicy } from './employees.policy.js';
import { EmployeesRepository } from './employees.repository.js';
import { EmployeesService } from './employees.service.js';

@Module({
  controllers: [EmployeesController],
  providers: [EmployeesService, EmployeesRepository, EmployeesPolicy],
})
export class EmployeesModule {}
