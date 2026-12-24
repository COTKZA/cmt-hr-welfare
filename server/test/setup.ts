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

/** Dropped and recreated on every run. */
const TEST_DATABASE = 'hr_welfare_db_test';

/** 1×1 PNG used as a signature. */
export const SIGNATURE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/** Builds the database from the project's SQL file, on the server in DATABASE_URL. */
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
  // The file must not select a database itself, or the tests would modify the real one.
  if (/^\s*(USE|(CREATE|DROP) (DATABASE|SCHEMA))\b/im.test(sql)) {
    throw new Error('The SQL file selects its own database');
  }
  await connection.query(`DROP DATABASE IF EXISTS ${TEST_DATABASE}`);
  await connection.query(`CREATE DATABASE ${TEST_DATABASE}`);
  await connection.query(`USE ${TEST_DATABASE}`);
  await connection.query(sql);
  // Keep reference data only; the tests create their own employees, units and users.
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
  /** Creates a user with the role and signs in through the API. */
  const signInAs = async (role: 'admin' | 'hr' | 'ceo') => {
    const username = `${role}.user`;
    await users.create({ username, role, password, fullName: `ผู้ใช้ ${role}` });
    const agent = request.agent(app.getHttpServer());
    const response = await agent
      .post('/api/auth/sign-in')
      .send({ username, password })
      .expect(200);
    // supertest does not send Secure cookies over HTTP, so set it manually.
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
