import { NextRequest, NextResponse } from 'next/server';
import {
  ensureAuthHydrated,
  persistAuthUsersAsync,
  verifyOtpChallenge,
} from '@/lib/auth/serverStore';
import {
  attachSessionCookie,
  clearOtpChallengeCookie,
  getOtpChallengeCookie,
} from '@/lib/auth/cookies';
import { OtpPurpose } from '@/lib/auth/types';

export async function POST(req: NextRequest) {
  try {
    await ensureAuthHydrated();
    const body = await req.json().catch(() => null);
    if (!body || typeof body.identifier !== 'string' || typeof body.code !== 'string') {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Identifier and 6-digit code are required.' },
        { status: 400 }
      );
    }

    const identifier = body.identifier.trim();
    const channel: 'email' | 'phone' = identifier.includes('@') ? 'email' : 'phone';
    const purpose: OtpPurpose = body.purpose || 'login';
    const challengeToken = await getOtpChallengeCookie();

    const result = verifyOtpChallenge({
      identifier,
      channel,
      purpose,
      code: body.code,
      rememberMe: Boolean(body.rememberMe),
      challengeToken,
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, message: result.message },
        { status: result.status }
      );
    }

    if (result.user) {
      await persistAuthUsersAsync();
    }

    const res = NextResponse.json({
      status: 'success',
      user: result.user || null,
      resetToken: result.resetToken || null,
    });

    clearOtpChallengeCookie(res);

    if (result.token) {
      attachSessionCookie(res, result.token, body.rememberMe ? result.maxAgeSec : undefined);
    }

    return res;
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Verification failed. Please retry.' },
      { status: 500 }
    );
  }
}
