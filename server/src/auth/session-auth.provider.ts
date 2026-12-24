import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';

/** อ่าน cookie แล้วคืนผู้ใช้ที่ session.store อ่านมาพร้อมกันแล้ว */
@Injectable()
export class SessionAuth extends SessionCookieProvider<AuthUser> {
  constructor(registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  validate(session: SessionRecord): AuthUser | null {
    return session.extra?.user ?? null;
  }
}
