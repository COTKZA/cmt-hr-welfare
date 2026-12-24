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
  CreateRelationshipDto,
  SaveFuneralRateDto,
  UpdateRelationshipDto,
} from './dto/funeral-rates.dto.js';
import { FuneralClaimsPolicy } from './funeral-claims.policy.js';
import { FuneralRatesService } from './funeral-rates.service.js';

@Controller('relationships')
export class RelationshipsController {
  constructor(private readonly rates: FuneralRatesService) {}

  @Get()
  @Can.Anyone()
  list() {
    return this.rates.listRelationships();
  }

  @Post()
  @Can(FuneralClaimsPolicy, 'manageRates')
  create(@Body() dto: CreateRelationshipDto) {
    return this.rates.createRelationship(dto);
  }

  @Patch(':code')
  @Can(FuneralClaimsPolicy, 'manageRates')
  update(@Param('code') code: string, @Body() dto: UpdateRelationshipDto) {
    return this.rates.updateRelationship(code, dto);
  }
}

@Controller('funeral-rates')
export class FuneralRatesController {
  constructor(private readonly rates: FuneralRatesService) {}

  @Get()
  @Can(FuneralClaimsPolicy, 'viewRates')
  list() {
    return this.rates.listRates();
  }

  @Post()
  @Can(FuneralClaimsPolicy, 'manageRates')
  create(@Body() dto: SaveFuneralRateDto) {
    return this.rates.createRate(dto);
  }

  @Patch(':id')
  @Can(FuneralClaimsPolicy, 'manageRates')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveFuneralRateDto,
  ) {
    return this.rates.updateRate(id, dto);
  }
}
