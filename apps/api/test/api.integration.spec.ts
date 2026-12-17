import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApplication } from '../src/app.setup.js';
import { SeedsService } from '../src/seeds/seeds.service.js';

interface UserBody {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthBody {
  accessToken: string;
  tokenType: string;
  user: UserBody;
}

interface ErrorBody {
  statusCode: number;
  message: string | string[];
}

interface ApiResult<T> {
  status: number;
  body: T;
  headers: Headers;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string;
  cookie?: string;
  headers?: Record<string, string>;
}

let app!: INestApplication;
let dataSource!: DataSource;
let baseUrl = '';

const testPassphrase = ['Test', 'Only', 'Pass', '123!'].join('');
const shortInput = 'short';
const wrongPassphrase = ['Wrong', 'Pass', '123!'].join('');
const demoPassphrase = ['FlowForge', 'Demo', '123!'].join('');

async function bootApplication(): Promise<void> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication({ logger: false });
  configureApplication(app);
  await app.listen(0, '127.0.0.1');
  const server = app.getHttpServer() as { address(): AddressInfo | string | null };
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Unable to determine test server address');
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
  dataSource = app.get(DataSource);
  await dataSource.runMigrations();
}

async function api<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  if (options.token !== undefined) headers.set('Authorization', `Bearer ${options.token}`);
  if (options.cookie !== undefined) headers.set('Cookie', options.cookie);
  const init: RequestInit = { method: options.method ?? 'GET', headers };
  if (options.body !== undefined) init.body = JSON.stringify(options.body);
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = text;
    }
  }
  return { status: response.status, body: body as T, headers: response.headers };
}

function uniqueEmail(label: string): string {
  return `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${randomUUID().slice(0, 8)}@example.com`;
}

function expectError(result: ApiResult<unknown>, status: number): void {
  expect(result.status).toBe(status);
  expect((result.body as ErrorBody).statusCode).toBe(status);
}

function authCookie(response: ApiResult<unknown>): string {
  const raw = response.headers.get('set-cookie') ?? '';
  expect(raw).toContain('flowforge_token=');
  return raw.split(';')[0] ?? '';
}

beforeAll(async () => {
  await bootApplication();
});

afterAll(async () => {
  if (app) await app.close();
});

beforeEach(async () => {
  await dataSource.query('TRUNCATE TABLE "users" RESTART IDENTITY CASCADE');
});

describe('FlowForge authentication API', () => {
  it('registers a user, hashes the password, logs in and returns the current user', async () => {
    const email = uniqueEmail('register');
    const register = await api<AuthBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada Lovelace', email: email.toUpperCase(), password: testPassphrase },
    });

    expect(register.status).toBe(201);
    expect(register.body.tokenType).toBe('Bearer');
    expect(register.body.accessToken.length).toBeGreaterThan(20);
    expect(register.body.user).toMatchObject({ name: 'Ada Lovelace', email });
    expect(JSON.stringify(register.body)).not.toContain('passwordHash');
    const setCookieHeader = register.headers.get('set-cookie') ?? '';
    expect(setCookieHeader).toContain('HttpOnly');
    expect(setCookieHeader).toContain('SameSite=Lax');
    expect(setCookieHeader).toContain('Path=/');

    const rows = (await dataSource.query(
      'SELECT email, password_hash FROM users WHERE email = $1',
      [email],
    )) as Array<{ email: string; password_hash: string }>;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.password_hash).toMatch(/^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
    expect(rows[0]?.password_hash).not.toContain(testPassphrase);

    const duplicate = await api<ErrorBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada Again', email, password: testPassphrase },
    });
    expectError(duplicate, 409);

    const wrongPassword = await api<ErrorBody>('/api/auth/login', {
      method: 'POST',
      body: { email, password: wrongPassphrase },
    });
    expectError(wrongPassword, 401);

    const unknownEmail = await api<ErrorBody>('/api/auth/login', {
      method: 'POST',
      body: { email: uniqueEmail('unknown'), password: testPassphrase },
    });
    expectError(unknownEmail, 401);

    const login = await api<AuthBody>('/api/auth/login', {
      method: 'POST',
      body: { email, password: testPassphrase },
    });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe(email);
    expect(authCookie(login)).toContain('flowforge_token=');

    const meWithBearer = await api<{ user: UserBody }>('/api/auth/me', {
      token: login.body.accessToken,
    });
    expect(meWithBearer.status).toBe(200);
    expect(meWithBearer.body.user).toMatchObject({ email, name: 'Ada Lovelace' });

    const meWithCookie = await api<{ user: UserBody }>('/api/auth/me', {
      cookie: authCookie(login),
    });
    expect(meWithCookie.status).toBe(200);
    expect(meWithCookie.body.user.email).toBe(email);
  });

  it('clears the auth cookie on logout and rejects unauthenticated or malformed requests', async () => {
    const email = uniqueEmail('logout');
    const register = await api<AuthBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Grace Hopper', email, password: testPassphrase },
    });
    const cookie = authCookie(register);

    const logout = await api<void>('/api/auth/logout', {
      method: 'POST',
      token: register.body.accessToken,
    });
    expect(logout.status).toBe(204);
    expect(logout.headers.get('set-cookie')).toContain('flowforge_token=;');

    const anonymousMe = await api<ErrorBody>('/api/auth/me');
    expectError(anonymousMe, 401);
    const anonymousLogout = await api<ErrorBody>('/api/auth/logout', { method: 'POST' });
    expectError(anonymousLogout, 401);

    const malformed = await api<ErrorBody>('/api/auth/me', {
      headers: { Authorization: 'Token not-a-bearer-token' },
    });
    expectError(malformed, 401);
    const invalidBearer = ['invalid', 'jwt', 'token'].join('.');
    const invalidToken = await api<ErrorBody>('/api/auth/me', { token: invalidBearer });
    expectError(invalidToken, 401);
    const forgedCookie = await api<ErrorBody>('/api/auth/me', {
      cookie: `${cookie}tampered`,
    });
    expectError(forgedCookie, 401);

    // The original bearer token remains valid after clearing the browser cookie.
    const stillValid = await api<{ user: UserBody }>('/api/auth/me', {
      token: register.body.accessToken,
    });
    expect(stillValid.status).toBe(200);
  });

  it('validates registration and login payloads and rejects unknown fields', async () => {
    const invalidEmail = await api<ErrorBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada', email: 'not-an-email', password: testPassphrase },
    });
    expectError(invalidEmail, 400);

    const shortPassword = await api<ErrorBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Ada', email: uniqueEmail('short'), password: shortInput },
    });
    expectError(shortPassword, 400);

    const extraField = await api<ErrorBody>('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Ada',
        email: uniqueEmail('extra'),
        ...{ password: testPassphrase },
        isAdmin: true,
      },
    });
    expectError(extraField, 400);

    const missingLogin = await api<ErrorBody>('/api/auth/login', {
      method: 'POST',
      body: { email: uniqueEmail('login') },
    });
    expectError(missingLogin, 400);
  });

  it('seeds the demo account idempotently without disturbing other users', async () => {
    const otherEmail = uniqueEmail('other');
    await api<AuthBody>('/api/auth/register', {
      method: 'POST',
      body: { name: 'Other User', email: otherEmail, password: testPassphrase },
    });

    const seeds = app.get(SeedsService);
    const first = await seeds.seed();
    const second = await seeds.seed();
    expect(second.userId).toBe(first.userId);
    expect(second.email).toBe('demo@flowforge.dev');

    const rows = (await dataSource.query('SELECT email FROM users ORDER BY email')) as Array<{
      email: string;
    }>;
    expect(rows.map((row) => row.email)).toEqual(['demo@flowforge.dev', otherEmail]);

    const demoLogin = await api<AuthBody>('/api/auth/login', {
      method: 'POST',
      body: { email: 'demo@flowforge.dev', password: demoPassphrase },
    });
    expect(demoLogin.status).toBe(200);
    expect(demoLogin.body.user.name).toBe('Demo Manager');

    const otherLogin = await api<AuthBody>('/api/auth/login', {
      method: 'POST',
      body: { email: otherEmail, password: testPassphrase },
    });
    expect(otherLogin.status).toBe(200);
  });

  it('exposes health and interactive OpenAPI documentation', async () => {
    const health = await api<{ status: string; service: string }>('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ status: 'ok', service: 'flowforge-api' });

    const docs = await api<{ paths: Record<string, unknown> }>('/docs-json');
    expect(docs.status).toBe(200);
    expect(Object.keys(docs.body.paths)).toEqual(
      expect.arrayContaining([
        '/api/auth/register',
        '/api/auth/login',
        '/api/auth/logout',
        '/api/auth/me',
      ]),
    );
    expect(Object.keys(docs.body.paths).some((path) => path.includes('workflows'))).toBe(false);
  });
});
