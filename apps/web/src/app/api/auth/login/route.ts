import { NextRequest, NextResponse } from 'next/server';
import { authenticateWithPassword, ensureAuthHydrated } from '@/lib/auth/serverStore';
import { attachSessionCookie } from '@/lib/auth/cookies';

export async function POST(req: NextRequest) {
  try {
    await ensureAuthHydrated();
    const body = await req.json().catch(() => null);
    if (!body || typeof body.identifier !== 'string' || typeof body.password !== 'string') {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Email/phone and password are required.' },
        { status: 400 }
      );
    }

    const result = authenticateWithPassword({
      identifier: body.identifier,
      password: body.password,
      rememberMe: Boolean(body.rememberMe),
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, message: result.message },
        { status: result.status }
      );
    }

    // Best-effort non-blocking sync if NestJS apps/api is running locally
    if (body.identifier.includes('@')) {
      fetch('http://localhost:4000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: body.identifier.trim(), password: body.password }),
        signal: AbortSignal.timeout(800),
      }).catch(() => {});
    }

    const res = NextResponse.json({
      status: 'success',
      user: result.user,
    });
    attachSessionCookie(res, result.token, body.rememberMe ? result.maxAgeSec : undefined);
    return res;
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Unable to sign in right now. Please retry.' },
      { status: 500 }
    );
  }
}
