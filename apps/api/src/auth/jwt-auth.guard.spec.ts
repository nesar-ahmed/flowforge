import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.entity.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

interface TestRequest {
  headers: {
    authorization?: string;
    cookie?: string;
  };
  user?: {
    userId: string;
    email: string;
    name: string;
  };
}

const USER_ID = '6f1c2a34-5b6d-4e7f-8a9b-0c1d2e3f4a5b';
const USER: User = {
  id: USER_ID,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  passwordHash: 'stored-hash',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

function contextFor(request: TestRequest): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let verifyAsync: ReturnType<typeof vi.fn>;
  let findById: ReturnType<typeof vi.fn>;
  let guard: JwtAuthGuard;

  beforeEach(() => {
    verifyAsync = vi.fn();
    findById = vi.fn();
    guard = new JwtAuthGuard(
      { verifyAsync } as unknown as JwtService,
      { findById } as unknown as UsersService,
    );
  });

  it('rejects requests without a bearer token or auth cookie', async () => {
    const request: TestRequest = { headers: {} };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
    expect(verifyAsync).not.toHaveBeenCalled();
  });

  it('authenticates a valid bearer token and attaches the current user', async () => {
    verifyAsync.mockResolvedValue({ sub: USER_ID, email: USER.email });
    findById.mockResolvedValue(USER);
    const request: TestRequest = { headers: { authorization: 'Bearer valid-token' } };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(verifyAsync).toHaveBeenCalledWith('valid-token');
    expect(findById).toHaveBeenCalledWith(USER_ID);
    expect(request.user).toEqual({ userId: USER_ID, email: USER.email, name: USER.name });
  });

  it('authenticates a valid httpOnly auth cookie', async () => {
    verifyAsync.mockResolvedValue({ sub: USER_ID, email: USER.email });
    findById.mockResolvedValue(USER);
    const request: TestRequest = {
      headers: { cookie: `theme=light; flowforge_token=cookie-token; other=value` },
    };

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(verifyAsync).toHaveBeenCalledWith('cookie-token');
    expect(request.user?.userId).toBe(USER_ID);
  });

  it('rejects malformed authorization headers even when a valid cookie is present', async () => {
    const request: TestRequest = {
      headers: { authorization: 'Basic dXNlcjpwYXNz', cookie: 'flowforge_token=valid-token' },
    };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
    expect(verifyAsync).not.toHaveBeenCalled();
  });

  it('rejects empty bearer tokens', async () => {
    const request: TestRequest = { headers: { authorization: 'Bearer    ' } };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
    expect(verifyAsync).not.toHaveBeenCalled();
  });

  it('rejects tokens that fail verification', async () => {
    verifyAsync.mockRejectedValue(new Error('jwt expired'));
    const request: TestRequest = { headers: { authorization: 'Bearer expired-token' } };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(
      'Invalid or expired access token',
    );
    expect(findById).not.toHaveBeenCalled();
  });

  it('rejects tokens whose subject is not a UUID without querying the database', async () => {
    verifyAsync.mockResolvedValue({ sub: 'not-a-uuid', email: USER.email });
    const request: TestRequest = { headers: { authorization: 'Bearer token' } };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(UnauthorizedException);
    expect(findById).not.toHaveBeenCalled();
  });

  it('rejects tokens for accounts that no longer exist', async () => {
    verifyAsync.mockResolvedValue({ sub: USER_ID, email: USER.email });
    findById.mockResolvedValue(null);
    const request: TestRequest = { headers: { authorization: 'Bearer token' } };

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow(
      'Account is no longer available',
    );
  });
});
