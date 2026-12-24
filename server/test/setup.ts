import 'dotenv/config';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { createConnection } from 'mariadb';
import request from 'supertest';

/** ชื่อฐานข้อมูลสำหรับ test เท่านั้น ถูกลบและสร้างใหม่ทุกครั้ง */
const TEST_DATABASE = 'hr_welfare_db_test';

/** PNG 1×1 จุด ใช้แทนลายเซ็น */
export const SIGNATURE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/** สร้างฐานข้อมูลจากไฟล์ SQL จริงของโปรเจกต์ บนเซิร์ฟเวอร์เดียวกับ DATABASE_URL */
async function createTestDatabase(): Promise<string> {
  const url = new URL(process.env.DATABASE_URL!);
  const connection = await createConnection({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
  });
  const file = join(import.meta.dirname, '../../sql/hr_welfare_db.sql');
  const sql = readFileSync(file, 'utf8');
  // ไฟล์ export ต้องไม่เลือกฐานข้อมูลเอง ไม่อย่างนั้น test จะไปแก้ฐานข้อมูลจริง
  if (/^\s*(USE|(CREATE|DROP) (DATABASE|SCHEMA))\b/im.test(sql)) {
    throw new Error('The SQL file selects its own database');
  }
  await connection.query(`DROP DATABASE IF EXISTS ${TEST_DATABASE}`);
  await connection.query(`CREATE DATABASE ${TEST_DATABASE}`);
  await connection.query(`USE ${TEST_DATABASE}`);
  await connection.query(sql);
  // เหลือเฉพาะข้อมูลตั้งต้น test สร้างพนักงาน หน่วยงาน และผู้ใช้เอง
  for (const table of [
    'sessions',
    'users',
    'employees',
    'funeral_benefit_rates',
    'departments',
    'positions',
  ]) {
    await connection.query(`DELETE FROM ${table}`);
  }
  await connection.end();
  url.pathname = `/${TEST_DATABASE}`;
  return url.toString();
}

export async function startApp() {
  const uploads = mkdtempSync(join(tmpdir(), 'welfare-e2e-'));
  process.env.DATABASE_URL = await createTestDatabase();
  process.env.UPLOAD_DIR = uploads;

  const { AppModule } = await import('../src/app.module.js');
  const { configureApp } = await import('../src/app.setup.js');
  const { UsersService } = await import('../src/users/users.service.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PasswordHasher)
    .useValue(new PasswordHasher({ logN: 10 }))
    .overrideGuard(ThrottlerGuard)
    .useValue({ canActivate: () => true })
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();

  const users = app.get(UsersService);
  const password = 'test-password';
  /** สร้างผู้ใช้ตามสิทธิ์แล้ว login ผ่าน API จริง */
  const signInAs = async (role: 'admin' | 'hr' | 'ceo') => {
    const username = `${role}.user`;
    await users.create({ username, role, password, fullName: `ผู้ใช้ ${role}` });
    const agent = request.agent(app.getHttpServer());
    const response = await agent
      .post('/api/auth/sign-in')
      .send({ username, password })
      .expect(200);
    // supertest ไม่ส่ง cookie ที่เป็น Secure ผ่าน http จึงใส่เอง
    const [cookie] = response.headers['set-cookie'][0].split(';');
    agent.set('Cookie', cookie);
    return agent;
  };

  return {
    app,
    signInAs,
    stop: async () => {
      await app.close();
      rmSync(uploads, { recursive: true, force: true });
    },
  };
}
