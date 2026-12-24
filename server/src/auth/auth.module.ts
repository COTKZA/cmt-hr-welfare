import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { ThrottlerModule } from '@nestjs/throttler';
import type { Env } from '../config/env.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionAuth } from './session-auth.provider.js';
import { PrismaSessionStore } from './session.store.js';

@Module({
  imports: [
    // Must precede AuthorizationModule, whose guard needs the user resolved here.
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        session: {
          absoluteTtl: '7d',
          idleTtl: '12h',
          trustedOrigins: [config.get('FRONTEND_URL')],
          metadata: (request) => ({
            userAgent: request.headers['user-agent']?.slice(0, 255) ?? null,
          }),
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    ThrottlerModule.forRoot([{ limit: 10, ttl: 60_000 }]),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, SessionAuth, PrismaSessionStore],
})
export class AuthModule {}
