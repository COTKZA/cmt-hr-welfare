import { randomBytes } from 'node:crypto';
import { parseArgs } from 'node:util';
import { ConflictException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AppModule } from '../app.module.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UsersService } from '../users/users.service.js';

const USAGE =
  'วิธีใช้: bun run create-admin <username> <ชื่อ-สกุล> [--password <รหัสผ่าน>]';

/**
 * สร้างผู้ใช้ admin คนแรก เพราะ SQL ไม่มีผู้ใช้ตั้งต้น
 * ไม่ระบุ --password = สุ่มให้และแสดงครั้งเดียว
 * รหัสผ่านที่ระบุเองสั้นกว่า 8 ตัวได้เฉพาะตอนพัฒนา
 */
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { password: { type: 'string' } },
});
const [username, ...nameParts] = positionals;
if (!username || nameParts.length === 0 || values.password === '') {
  console.error(USAGE);
  process.exit(1);
}

const password = values.password ?? randomBytes(12).toString('base64url');
const dto = plainToInstance(CreateUserDto, {
  username,
  fullName: nameParts.join(' '),
  role: 'admin',
  password,
});
const errors = await validate(dto);
const weakPassword = errors.some((error) => error.property === 'password');
const allowWeak = process.env.NODE_ENV !== 'production';
const blocking = errors.filter(
  (error) => !(error.property === 'password' && allowWeak),
);
if (blocking.length > 0) {
  for (const error of blocking) {
    console.error(Object.values(error.constraints ?? {}).join('\n'));
  }
  process.exit(1);
}

const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error', 'warn'],
});
try {
  await app.get(UsersService).create(dto);
  console.log(`สร้างผู้ใช้ ${username} แล้ว`);
  if (values.password === undefined) {
    console.log(`รหัสผ่านชั่วคราว: ${password}`);
    console.log('ระบบจะไม่แสดงรหัสผ่านนี้อีก กรุณาเปลี่ยนหลัง login ครั้งแรก');
  } else if (weakPassword) {
    console.warn('รหัสผ่านนี้เดาง่าย ต้องเปลี่ยนก่อนให้คนอื่นเข้าใช้');
  }
} catch (error) {
  if (!(error instanceof ConflictException)) throw error;
  console.error(`มีผู้ใช้ ${username} อยู่แล้ว จึงไม่ได้สร้างใหม่ ใช้บัญชีเดิม login ได้เลย`);
  process.exitCode = 1;
} finally {
  await app.close();
}
