import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  ensureAuthHydrated,
  OTP_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifySignedSessionToken,
} from './serverStore';
import { PublicUser } from './types';

export function attachSessionCookie(
  res: NextResponse,
  token: string,
  maxAgeSec?: number
) {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    ...(typeof maxAgeSec === 'number' ? { maxAge: maxAgeSec } : {}),
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function attachOtpChallengeCookie(
  res: NextResponse,
  token: string,
  maxAgeSec = 300
) {
  res.cookies.set(OTP_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSec,
  });
}

export function clearOtpChallengeCookie(res: NextResponse) {
  res.cookies.set(OTP_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getOtpChallengeCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(OTP_COOKIE_NAME)?.value;
}

export async function getAuthenticatedSessionUser(): Promise<PublicUser | null> {
  await ensureAuthHydrated();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySignedSessionToken(token);
}
