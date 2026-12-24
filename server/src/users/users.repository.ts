import { Injectable } from '@nestjs/common';
import type { Prisma, users } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type UserRow = Omit<users, 'password_hash'>;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** The only query that reads the password hash. */
  findCredentials(username: string): Promise<users | null> {
    return this.prisma.users.findUnique({ where: { username } });
  }

  list(): Promise<UserRow[]> {
    return this.prisma.users.findMany({
      omit: { password_hash: true },
      orderBy: { username: 'asc' },
    });
  }

  create(data: Prisma.usersCreateInput): Promise<UserRow> {
    return this.prisma.users.create({ data, omit: { password_hash: true } });
  }

  /**
   * Updates or deletes a user while holding a lock on the admin rows,
   * so concurrent requests cannot remove the last admin.
   */
  withAdminsLocked<T>(
    work: (tx: Prisma.TransactionClient, adminIds: number[]) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      const admins = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM users WHERE role = 'admin' FOR UPDATE`;
      return work(
        tx,
        admins.map((row) => Number(row.id)),
      );
    });
  }

  async updatePasswordHash(id: number, password_hash: string): Promise<void> {
    await this.prisma.users.update({ where: { id }, data: { password_hash } });
  }
}
