import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/cookies';

export async function POST() {
  const res = NextResponse.json({ status: 'success', message: 'Signed out cleanly.' });
  clearSessionCookie(res);
  return res;
}
