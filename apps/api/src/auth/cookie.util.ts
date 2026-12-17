export const AUTH_COOKIE_NAME = 'flowforge_token';

export interface AuthCookieOptions {
  httpOnly: true;
  sameSite: 'lax';
  secure: boolean;
  path: '/';
  maxAge: number;
}

/** Minimal view of the Express response used for setting/clearing auth cookies. */
export interface CookieWriter {
  cookie(name: string, value: string, options: AuthCookieOptions): unknown;
  clearCookie(name: string, options: Omit<AuthCookieOptions, 'maxAge'>): unknown;
}

export function buildAuthCookieOptions(secure: boolean, maxAgeMs: number): AuthCookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function clearCookieOptions(secure: boolean): Omit<AuthCookieOptions, 'maxAge'> {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
  };
}

export function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }

  for (const part of cookieHeader.split(';')) {
    const separatorIndex = part.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = part.slice(0, separatorIndex).trim();
    if (key !== name) {
      continue;
    }

    const rawValue = part.slice(separatorIndex + 1).trim();
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return null;
}

export function getBearerToken(authorization: string | undefined): string | null {
  if (authorization === undefined) {
    return null;
  }

  const parts = authorization.trim().split(/\s+/);
  const scheme = parts[0];
  if (scheme?.toLowerCase() !== 'bearer') {
    return null;
  }

  const token = parts.slice(1).join(' ');
  return token.length > 0 ? token : null;
}
