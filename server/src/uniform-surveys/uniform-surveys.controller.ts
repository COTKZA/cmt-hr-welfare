import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  CreateUniformSurveyDto,
  ListEligibleEmployeesDto,
  PrintUniformSurveyDto,
  ReceiveUniformDto,
  SaveUniformResponseDto,
  UpdateUniformSurveyDto,
} from './dto/uniform-surveys.dto.js';
import { UniformSurveysPolicy } from './uniform-surveys.policy.js';
import { UniformSurveysService } from './uniform-surveys.service.js';

@Controller('uniform-surveys')
export class UniformSurveysController {
  constructor(private readonly surveys: UniformSurveysService) {}

  @Get()
  @Can.Anyone()
  list() {
    return this.surveys.list();
  }

  @Post()
  @Can(UniformSurveysPolicy, 'manage')
  create(@Body() dto: CreateUniformSurveyDto) {
    return this.surveys.create(dto);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.surveys.findOne(id);
  }

  @Patch(':id')
  @Can(UniformSurveysPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUniformSurveyDto,
  ) {
    return this.surveys.update(id, dto);
  }

  @Get(':id/employees')
  @Can.Anyone()
  listEmployees(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: ListEligibleEmployeesDto,
  ) {
    return this.surveys.listEmployees(id, query);
  }

  @Get(':id/summary')
  @Can.Anyone()
  summary(@Param('id', ParseIntPipe) id: number) {
    return this.surveys.summary(id);
  }

  @Get(':id/print')
  @Can.Anyone()
  print(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: PrintUniformSurveyDto,
  ) {
    return this.surveys.print(id, query.departmentId);
  }

  @Put(':id/responses/:employeeId')
  @Can(UniformSurveysPolicy, 'manage')
  @HttpCode(204)
  saveResponse(
    @Param('id', ParseIntPipe) id: number,
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Body() dto: SaveUniformResponseDto,
  ) {
    return this.surveys.saveResponse(id, employeeId, dto);
  }

  @Delete(':id/responses/:employeeId')
  @Can(UniformSurveysPolicy, 'manage')
  @HttpCode(204)
  removeResponse(
    @Param('id', ParseIntPipe) id: number,
    @Param('employeeId', ParseIntPipe) employeeId: number,
  ) {
    return this.surveys.removeResponse(id, employeeId);
  }

  @Post(':id/responses/:employeeId/receive')
  @Can(UniformSurveysPolicy, 'manage')
  @HttpCode(204)
  receive(
    @Param('id', ParseIntPipe) id: number,
    @Param('employeeId', ParseIntPipe) employeeId: number,
    @Body() dto: ReceiveUniformDto,
  ) {
    return this.surveys.receive(id, employeeId, dto.signature);
  }
}
