import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';
import { ObserveInstrument } from './observe.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  instrument: ObserveInstrument,
});
configureApp(app);
await app.listen(app.get<ConfigService<Env, true>>(ConfigService).get('PORT'));
