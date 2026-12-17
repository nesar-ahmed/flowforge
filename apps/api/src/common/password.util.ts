import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const HASH_SCHEME = 'scrypt';

/**
 * Hashes a plaintext password with scrypt and a per-password random salt.
 * Format: `scrypt$<salt-hex>$<derived-key-hex>`.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;

  return `${HASH_SCHEME}$${salt}$${derivedKey.toString('hex')}`;
}

/**
 * Verifies a plaintext password against a stored scrypt hash using a
 * constant-time comparison. Malformed hashes return false instead of throwing.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3) {
    return false;
  }

  const [scheme, salt, hashHex] = parts;
  if (
    scheme !== HASH_SCHEME ||
    !salt ||
    !hashHex ||
    hashHex.length !== KEY_LENGTH * 2 ||
    !/^[0-9a-f]+$/i.test(hashHex)
  ) {
    return false;
  }

  const expectedKey = Buffer.from(hashHex, 'hex');
  if (expectedKey.length !== KEY_LENGTH) {
    return false;
  }

  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return timingSafeEqual(derivedKey, expectedKey);
}

/**
 * A syntactically valid hash used to equalize work when a login is attempted
 * for an unknown email address. It never matches a real password.
 */
export const TIMING_DUMMY_PASSWORD_HASH = `${HASH_SCHEME}$${'0'.repeat(SALT_LENGTH * 2)}$${'0'.repeat(KEY_LENGTH * 2)}`;
