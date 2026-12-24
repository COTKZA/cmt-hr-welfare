import { Module } from '@nestjs/common';
import { WelfareItemsController } from './welfare-items.controller.js';
import { WelfareItemsPolicy } from './welfare-items.policy.js';
import { WelfareItemsService } from './welfare-items.service.js';

@Module({
  controllers: [WelfareItemsController],
  providers: [WelfareItemsService, WelfareItemsPolicy],
})
export class WelfareItemsModule {}
