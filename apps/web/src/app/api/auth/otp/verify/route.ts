import { NextRequest, NextResponse } from 'next/server';
import { verifyOtpChallenge } from '@/lib/auth/serverStore';
import { attachSessionCookie } from '@/lib/auth/cookies';
import { OtpPurpose } from '@/lib/auth/types';

export async function POST(req: NextRequest) {
  try {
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

    const result = verifyOtpChallenge({
      identifier,
      channel,
      purpose,
      code: body.code,
      rememberMe: Boolean(body.rememberMe),
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, message: result.message },
        { status: result.status }
      );
    }

    const res = NextResponse.json({
      status: 'success',
      user: result.user || null,
      resetToken: result.resetToken || null,
    });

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
