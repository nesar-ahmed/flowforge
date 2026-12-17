import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User, UserResponse } from './types';

const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000';

async function readCookieHeader(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

/** Returns the signed-in user from the forwarded auth cookie, or null. */
export async function getCurrentUser(): Promise<User | null> {
  // Read cookies outside the try/catch so Next.js dynamic-rendering signals are never swallowed.
  const cookieHeader = await readCookieHeader();

  try {
    const headers = new Headers();
    if (cookieHeader.length > 0) {
      headers.set('Cookie', cookieHeader);
    }
    const response = await fetch(`${API_INTERNAL_URL}/api/auth/me`, {
      headers,
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }
    const body = (await response.json()) as UserResponse;
    return body.user;
  } catch {
    return null;
  }
}

/** Server-side guard for protected routes: redirects to /login when unauthenticated. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}
