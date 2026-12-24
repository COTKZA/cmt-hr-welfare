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
import { CreateMemoDto } from './dto/create-memo.dto.js';
import { ListMemosDto } from './dto/list-memos.dto.js';
import {
  CloseMemoResponseDto,
  SaveMemoResponseDto,
} from './dto/memo-response.dto.js';
import { UpdateMemoDto } from './dto/update-memo.dto.js';
import { MemosPolicy } from './memos.policy.js';
import { MemosService } from './memos.service.js';

@Controller('memos')
export class MemosController {
  constructor(private readonly memos: MemosService) {}

  @Get()
  @Can.Anyone()
  list(@Query() query: ListMemosDto) {
    return this.memos.list(query);
  }

  @Post()
  @Can(MemosPolicy, 'write')
  create(@Body() dto: CreateMemoDto, @CurrentUser() user: AuthUser) {
    return this.memos.create(dto, user);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.memos.findOne(id);
  }

  @Get(':id/print')
  @Can.Anyone()
  print(@Param('id', ParseIntPipe) id: number) {
    return this.memos.print(id);
  }

  @Patch(':id')
  @Can(MemosPolicy, 'write')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMemoDto) {
    return this.memos.update(id, dto);
  }

  @Delete(':id')
  @Can(MemosPolicy, 'write')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.memos.remove(id);
  }

  @Post(':id/review')
  @Can(MemosPolicy, 'review')
  @HttpCode(200)
  review(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.memos.review(id, user);
  }

  @Post(':id/approve')
  @Can(MemosPolicy, 'approve')
  @HttpCode(200)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.memos.approve(id, user);
  }

  @Post(':id/responses')
  @Can(MemosPolicy, 'write')
  addResponse(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveMemoResponseDto,
  ) {
    return this.memos.addResponse(id, dto);
  }

  @Patch(':id/responses/:responseId')
  @Can(MemosPolicy, 'write')
  updateResponse(
    @Param('id', ParseIntPipe) id: number,
    @Param('responseId', ParseIntPipe) responseId: number,
    @Body() dto: SaveMemoResponseDto,
  ) {
    return this.memos.updateResponse(id, responseId, dto);
  }

  @Post(':id/responses/:responseId/close')
  @Can(MemosPolicy, 'approve')
  @HttpCode(200)
  closeResponse(
    @Param('id', ParseIntPipe) id: number,
    @Param('responseId', ParseIntPipe) responseId: number,
    @Body() dto: CloseMemoResponseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.memos.closeResponse(id, responseId, dto, user);
  }
}
