import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  CreateCompanyDto,
  CreateDepartmentDto,
  CreatePositionDto,
  UpdateCompanyDto,
  UpdateDepartmentDto,
  UpdatePositionDto,
} from './dto/organization.dto.js';
import { OrganizationPolicy } from './organization.policy.js';
import { OrganizationService } from './organization.service.js';

/** Readable by every signed-in user, because filters and forms across the app need it. */
@Controller('companies')
export class CompaniesController {
  constructor(private readonly organization: OrganizationService) {}

  @Get()
  @Can.Anyone()
  list() {
    return this.organization.list('companies');
  }

  @Post()
  @Can(OrganizationPolicy, 'manage')
  create(@Body() dto: CreateCompanyDto) {
    return this.organization.create('companies', dto);
  }

  @Patch(':id')
  @Can(OrganizationPolicy, 'manage')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCompanyDto) {
    return this.organization.update('companies', id, dto);
  }
}

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly organization: OrganizationService) {}

  @Get()
  @Can.Anyone()
  list() {
    return this.organization.list('departments');
  }

  @Post()
  @Can(OrganizationPolicy, 'manage')
  create(@Body() dto: CreateDepartmentDto) {
    return this.organization.create('departments', dto);
  }

  @Patch(':id')
  @Can(OrganizationPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDepartmentDto,
  ) {
    return this.organization.update('departments', id, dto);
  }
}

@Controller('positions')
export class PositionsController {
  constructor(private readonly organization: OrganizationService) {}

  @Get()
  @Can.Anyone()
  list() {
    return this.organization.listPositions();
  }

  @Post()
  @Can(OrganizationPolicy, 'manage')
  create(@Body() dto: CreatePositionDto) {
    return this.organization.createPosition(dto);
  }

  @Patch(':id')
  @Can(OrganizationPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePositionDto,
  ) {
    return this.organization.updatePosition(id, dto);
  }
}
