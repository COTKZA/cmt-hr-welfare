import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import type { Prisma, sessions } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toAuthUser } from './auth-user.js';

/** เก็บ cookie session ในตาราง sessions */
@Injectable()
export class PrismaSessionStore implements SessionStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.prisma.sessions.findUnique({
      where: { id },
      include: { users: { omit: { password_hash: true } } },
    });
    return row
      ? { ...toRecord(row), extra: { user: toAuthUser(row.users) } }
      : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.prisma.sessions.create({
      data: {
        id: record.id,
        user_id: Number(record.userId),
        created_at: record.createdAt,
        expires_at: record.expiresAt,
        last_active_at: record.lastActiveAt,
        mfa: record.mfa,
        metadata: record.metadata as Prisma.InputJsonObject | undefined,
      },
    });
    await this.prisma.sessions.deleteMany({
      where: { expires_at: { lte: record.createdAt } },
    });
  }

  /** แก้เฉพาะ session ที่ยังอยู่ เพื่อไม่ให้ session ที่ logout ไปแล้วกลับมา */
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.sessions.updateMany({
      where: { id, last_active_at: { lt: lastActiveAt } },
      data: { last_active_at: lastActiveAt },
    });
  }

  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.sessions.deleteMany({ where: { id } });
    return count > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.prisma.sessions.findMany({
      where: { user_id: Number(userId) },
    });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.sessions.deleteMany({
      where: { user_id: Number(userId) },
    });
  }
}

function toRecord(row: sessions): SessionRecord {
  return {
    id: row.id,
    userId: String(row.user_id),
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    lastActiveAt: row.last_active_at,
    ...(row.mfa && { mfa: row.mfa }),
    ...(row.metadata !== null && {
      metadata: row.metadata as Record<string, unknown>,
    }),
  };
}
