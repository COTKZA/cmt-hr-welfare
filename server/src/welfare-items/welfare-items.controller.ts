import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import {
  CreateWelfareItemDto,
  UpdateItemVariantDto,
  UpdateWelfareItemDto,
} from './dto/welfare-items.dto.js';
import { WelfareItemsPolicy } from './welfare-items.policy.js';
import { WelfareItemsService } from './welfare-items.service.js';

@Controller()
export class WelfareItemsController {
  constructor(private readonly items: WelfareItemsService) {}

  @Get('welfare-items')
  @Can.Anyone()
  list() {
    return this.items.list();
  }

  @Get('sizes')
  @Can.Anyone()
  listSizes() {
    return this.items.listSizes();
  }

  @Post('welfare-items')
  @Can(WelfareItemsPolicy, 'manage')
  create(@Body() dto: CreateWelfareItemDto) {
    return this.items.create(dto);
  }

  @Patch('welfare-items/:id')
  @Can(WelfareItemsPolicy, 'manage')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWelfareItemDto,
  ) {
    return this.items.update(id, dto);
  }

  @Patch('item-variants/:id')
  @Can(WelfareItemsPolicy, 'manage')
  @HttpCode(204)
  updateVariant(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateItemVariantDto,
  ) {
    return this.items.updateVariant(id, dto);
  }
}
