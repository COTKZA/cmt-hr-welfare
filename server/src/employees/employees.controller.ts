import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  CreateEmployeeDto,
  ListEmployeesDto,
  UpdateEmployeeDto,
} from './dto/employees.dto.js';
import { EmployeesPolicy } from './employees.policy.js';
import { EmployeesService } from './employees.service.js';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Get()
  @Can.Anyone()
  list(@Query() query: ListEmployeesDto) {
    return this.employees.list(query);
  }

  @Post()
  @Can(EmployeesPolicy, 'manage')
  create(@Body() dto: CreateEmployeeDto) {
    return this.employees.create(dto);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.employees.findOne(id);
  }

  @Patch(':id')
  @Can(EmployeesPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.employees.update(id, dto);
  }

  @Get(':id/welfare-history')
  @Can.Anyone()
  welfareHistory(@Param('id', ParseIntPipe) id: number) {
    return this.employees.welfareHistory(id);
  }
}
