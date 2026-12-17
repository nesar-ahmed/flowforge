import { describe, expect, it } from 'vitest';
import { TIMING_DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from './password.util.js';

describe('password utilities', () => {
  it('hashes a password with scrypt and a unique random salt', async () => {
    const password = 'Correct horse battery staple';
    const firstHash = await hashPassword(password);
    const secondHash = await hashPassword(password);

    expect(firstHash).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(firstHash).not.toBe(secondHash);
    expect(firstHash).not.toContain(password);
    expect(secondHash).not.toContain(password);
  });

  it('verifies a matching password and rejects a wrong one', async () => {
    const passwordHash = await hashPassword('StrongPass123!');

    await expect(verifyPassword('StrongPass123!', passwordHash)).resolves.toBe(true);
    await expect(verifyPassword('strongpass123!', passwordHash)).resolves.toBe(false);
    await expect(verifyPassword('', passwordHash)).resolves.toBe(false);
  });

  it('returns false instead of throwing for malformed or dummy hashes', async () => {
    await expect(verifyPassword('anything', '')).resolves.toBe(false);
    await expect(verifyPassword('anything', 'not-a-hash')).resolves.toBe(false);
    await expect(verifyPassword('anything', 'scrypt$salt')).resolves.toBe(false);
    await expect(verifyPassword('anything', 'bcrypt$00$00')).resolves.toBe(false);
    await expect(verifyPassword('anything', 'scrypt$abcd$not-hex')).resolves.toBe(false);
    await expect(verifyPassword('anything', TIMING_DUMMY_PASSWORD_HASH)).resolves.toBe(false);
  });
});
