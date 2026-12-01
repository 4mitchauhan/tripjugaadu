import { NextResponse } from 'next/server';
import { clearSessionCookie, getAuthenticatedSessionUser } from '@/lib/auth/cookies';
import { invalidateAllUserSessions } from '@/lib/auth/serverStore';

export async function POST() {
  const user = await getAuthenticatedSessionUser();
  if (user) {
    invalidateAllUserSessions(user.id);
  }
  const res = NextResponse.json({
    status: 'success',
    message: 'All active sessions have been signed out.',
  });
  clearSessionCookie(res);
  return res;
}
