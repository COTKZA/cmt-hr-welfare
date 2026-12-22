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
import { Can } from '@nestjs/authorization';
import {
  ListNewHireIssuesDto,
  PrintNewHireIssuesDto,
  ReceiveNewHireIssueDto,
  SaveNewHireIssueDto,
} from './dto/new-hire-issues.dto.js';
import { NewHireIssuesPolicy } from './new-hire-issues.policy.js';
import { NewHireIssuesService } from './new-hire-issues.service.js';

@Controller('new-hire-issues')
export class NewHireIssuesController {
  constructor(private readonly issues: NewHireIssuesService) {}

  @Get()
  @Can.Anyone()
  list(@Query() query: ListNewHireIssuesDto) {
    return this.issues.list(query);
  }

  @Post()
  @Can(NewHireIssuesPolicy, 'manage')
  create(@Body() dto: SaveNewHireIssueDto) {
    return this.issues.create(dto);
  }

  @Get('print')
  @Can.Anyone()
  print(@Query() query: PrintNewHireIssuesDto) {
    return this.issues.print(query.date);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.issues.findOne(id);
  }

  @Patch(':id')
  @Can(NewHireIssuesPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveNewHireIssueDto,
  ) {
    return this.issues.update(id, dto);
  }

  @Delete(':id')
  @Can(NewHireIssuesPolicy, 'manage')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.issues.remove(id);
  }

  @Post(':id/receive')
  @Can(NewHireIssuesPolicy, 'manage')
  @HttpCode(200)
  receive(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReceiveNewHireIssueDto,
  ) {
    return this.issues.receive(id, dto.signature);
  }
}
