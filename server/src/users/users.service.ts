import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PasswordHasher, SessionService } from '@nestjs/authentication';
import type { AuthUser } from '../auth/auth-user.js';
import { isUniqueViolation } from '../common/document-no.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import { type UserRow, UsersRepository } from './users.repository.js';

function toResponse(row: UserRow) {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role,
  };
}

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly passwords: PasswordHasher,
    private readonly sessions: SessionService,
  ) {}

  async list() {
    return (await this.repository.list()).map(toResponse);
  }

  async create(dto: CreateUserDto) {
    const password_hash = await this.passwords.hash(dto.password);
    return this.rejectDuplicate(
      this.repository.create({
        username: dto.username,
        full_name: dto.fullName,
        role: dto.role,
        password_hash,
      }),
    );
  }

  async update(id: number, dto: UpdateUserDto) {
    return this.rejectDuplicate(
      this.repository.withAdminsLocked((tx, adminIds) => {
        if (dto.role && dto.role !== 'admin') this.keepOneAdmin(id, adminIds);
        return tx.users.update({
          where: { id },
          data: {
            username: dto.username,
            full_name: dto.fullName,
            role: dto.role,
          },
          omit: { password_hash: true },
        });
      }),
    );
  }

  async remove(id: number, current: AuthUser): Promise<void> {
    if (id === current.id) {
      throw new BadRequestException('ลบบัญชีที่กำลังใช้งานอยู่ไม่ได้');
    }
    await this.repository.withAdminsLocked(async (tx, adminIds) => {
      this.keepOneAdmin(id, adminIds);
      // session ถูกลบตาม (ON DELETE CASCADE) ส่วนผู้ที่เคยลงชื่อในเอกสาร MySQL จะไม่ให้ลบ
      await tx.users.delete({ where: { id } });
    });
  }

  async resetPassword(id: number, password: string): Promise<void> {
    await this.repository.updatePasswordHash(
      id,
      await this.passwords.hash(password),
    );
    await this.sessions.revokeAll(String(id));
  }

  private keepOneAdmin(id: number, adminIds: number[]) {
    if (adminIds.length === 1 && adminIds[0] === id) {
      throw new BadRequestException('ต้องมีผู้ใช้สิทธิ์ admin อย่างน้อย 1 คน');
    }
  }

  private async rejectDuplicate(saving: Promise<UserRow>) {
    try {
      return toResponse(await saving);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('มีชื่อผู้ใช้นี้อยู่แล้ว');
      }
      throw error;
    }
  }
}
