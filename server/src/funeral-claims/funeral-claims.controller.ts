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
  EstimateBenefitDto,
  ListFuneralClaimsDto,
  PrintFuneralClaimsDto,
  SaveFuneralClaimDto,
  SettleFuneralClaimDto,
} from './dto/funeral-claims.dto.js';
import { FuneralClaimsPolicy } from './funeral-claims.policy.js';
import { FuneralClaimsService } from './funeral-claims.service.js';

@Controller('funeral-claims')
export class FuneralClaimsController {
  constructor(private readonly claims: FuneralClaimsService) {}

  @Get()
  @Can.Anyone()
  list(@Query() query: ListFuneralClaimsDto) {
    return this.claims.list(query);
  }

  @Post()
  @Can(FuneralClaimsPolicy, 'manage')
  create(@Body() dto: SaveFuneralClaimDto) {
    return this.claims.create(dto);
  }

  @Get('estimate')
  @Can(FuneralClaimsPolicy, 'manage')
  estimate(@Query() query: EstimateBenefitDto) {
    return this.claims.estimate(query);
  }

  @Get('print')
  @Can.Anyone()
  print(@Query() query: PrintFuneralClaimsDto) {
    return this.claims.print(query.year);
  }

  @Get(':id')
  @Can.Anyone()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.claims.findOne(id);
  }

  @Patch(':id')
  @Can(FuneralClaimsPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveFuneralClaimDto,
  ) {
    return this.claims.update(id, dto);
  }

  @Delete(':id')
  @Can(FuneralClaimsPolicy, 'manage')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.claims.remove(id);
  }

  @Post(':id/settle')
  @Can(FuneralClaimsPolicy, 'manage')
  @HttpCode(200)
  settle(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SettleFuneralClaimDto,
  ) {
    return this.claims.settle(id, dto.benefitAmount);
  }

  /** ยกเลิกการสรุปเงิน เพื่อกลับไปแก้ไขรายการได้ */
  @Delete(':id/settle')
  @Can(FuneralClaimsPolicy, 'manage')
  unsettle(@Param('id', ParseIntPipe) id: number) {
    return this.claims.settle(id, null);
  }
}
