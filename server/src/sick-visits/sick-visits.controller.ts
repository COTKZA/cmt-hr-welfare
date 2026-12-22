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
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { AuthUser } from '../auth/auth-user.js';
import {
  ApproveSickVisitDto,
  CreateSickVisitDto,
  LinkMemoDto,
  ListSickVisitsDto,
  PrintSickVisitsDto,
  ReceiveSickVisitDto,
  UpdateSickVisitDto,
} from './dto/sick-visits.dto.js';
import { SickVisitsPolicy } from './sick-visits.policy.js';
import { SickVisitsService } from './sick-visits.service.js';

@Controller('sick-visits')
export class SickVisitsController {
  constructor(private readonly sickVisits: SickVisitsService) {}

  @Get()
  @Can.Anyone()
  list(@Query() query: ListSickVisitsDto, @CurrentUser() user: AuthUser) {
    return this.sickVisits.list(query, user);
  }

  @Post()
  @Can(SickVisitsPolicy, 'manage')
  create(@Body() dto: CreateSickVisitDto, @CurrentUser() user: AuthUser) {
    return this.sickVisits.create(dto, user);
  }

  @Get('print')
  @Can.Anyone()
  print(@Query() query: PrintSickVisitsDto, @CurrentUser() user: AuthUser) {
    return this.sickVisits.print(query, user);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.sickVisits.findOne(id, user);
  }

  @Patch(':id')
  @Can(SickVisitsPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSickVisitDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.sickVisits.update(id, dto, user);
  }

  @Delete(':id')
  @Can(SickVisitsPolicy, 'manage')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sickVisits.remove(id);
  }

  @Post(':id/approve')
  @Can(SickVisitsPolicy, 'manage')
  @HttpCode(200)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ApproveSickVisitDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.sickVisits.approve(id, dto, user);
  }

  @Post(':id/receive')
  @Can(SickVisitsPolicy, 'manage')
  @HttpCode(200)
  receive(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReceiveSickVisitDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.sickVisits.receive(id, dto, user);
  }

  @Patch(':id/memo')
  @Can(SickVisitsPolicy, 'manage')
  linkMemo(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LinkMemoDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.sickVisits.linkMemo(id, dto.memoId, user);
  }
}
