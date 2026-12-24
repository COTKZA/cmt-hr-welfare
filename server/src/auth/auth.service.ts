import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  PasswordHasher,
  SessionService,
  SignInService,
} from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import { type AuthUser, toAuthUser } from './auth-user.js';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import type { SignInDto } from './dto/sign-in.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwords: PasswordHasher,
    private readonly signInService: SignInService,
    private readonly sessions: SessionService,
  ) {}

  async signIn(dto: SignInDto): Promise<AuthUser> {
    const found = await this.users.findCredentials(dto.username);
    // ตรวจรหัสผ่านก่อนเสมอ แม้ไม่พบผู้ใช้ เวลาตอบจึงไม่บอกว่ามีชื่อผู้ใช้นี้หรือไม่
    const valid = await this.passwords.verify(
      dto.password,
      found?.password_hash,
    );
    if (!valid || !found) {
      throw new UnauthorizedException('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
    await this.signInService.signIn(String(found.id), { method: 'password' });
    return toAuthUser(found);
  }

  async signOut(): Promise<void> {
    await this.signInService.signOut();
  }

  /** เปลี่ยนแล้วเครื่องอื่นที่ login บัญชีนี้ค้างไว้จะหลุดทั้งหมด */
  async changePassword(
    user: AuthUser,
    sessionId: string,
    dto: ChangePasswordDto,
  ): Promise<void> {
    const found = await this.users.findCredentials(user.username);
    if (
      !(await this.passwords.verify(dto.currentPassword, found?.password_hash))
    ) {
      throw new BadRequestException('รหัสผ่านปัจจุบันไม่ถูกต้อง');
    }
    await this.users.updatePasswordHash(
      user.id,
      await this.passwords.hash(dto.newPassword),
    );
    await this.sessions.revokeAll(String(user.id), { except: sessionId });
  }
}
