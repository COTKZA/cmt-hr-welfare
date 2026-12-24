import { Controller, Get } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  @Can.Anyone()
  get() {
    return this.dashboard.get();
  }
}
