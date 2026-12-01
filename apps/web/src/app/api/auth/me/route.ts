import { NextResponse } from 'next/server';
import { clearSessionCookie, getAuthenticatedSessionUser } from '@/lib/auth/cookies';

export async function GET() {
  const user = await getAuthenticatedSessionUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({ authenticated: true, user }, { status: 200 });
}

export async function DELETE() {
  const res = NextResponse.json({ status: 'success' });
  clearSessionCookie(res);
  return res;
}
