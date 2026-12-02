import { NextRequest, NextResponse } from 'next/server';
import {
  ensureAuthHydrated,
  persistAuthUsersAsync,
  registerTravellerAccount,
} from '@/lib/auth/serverStore';
import { attachOtpChallengeCookie, attachSessionCookie } from '@/lib/auth/cookies';
import { sendOtpEmail } from '@/lib/auth/email';

export async function POST(req: NextRequest) {
  try {
    await ensureAuthHydrated();
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Invalid registration payload.' },
        { status: 400 }
      );
    }

    const result = registerTravellerAccount({
      fullName: String(body.fullName || ''),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      password: String(body.password || ''),
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, field: result.field, message: result.message },
        { status: result.status }
      );
    }

    await persistAuthUsersAsync();

    const emailRes = result.otpCode
      ? await sendOtpEmail({
          to: result.user.email,
          code: result.otpCode,
          purpose: 'signup',
          recipientName: result.user.fullName,
        })
      : { sent: false, error: 'Verification code could not be generated.' };

    // Best-effort sync to NestJS apps/api when available
    fetch('http://localhost:4000/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: result.user.email,
        password: String(body.password || ''),
        fullName: result.user.fullName,
      }),
      signal: AbortSignal.timeout(800),
    }).catch(() => {});

    const res = NextResponse.json(
      {
        status: 'success',
        user: result.user,
        emailSent: emailRes.sent,
        emailNotice: emailRes.sent ? undefined : emailRes.error,
        devOtpPreview: result.otpPreview,
      },
      { status: 201 }
    );
    attachSessionCookie(res, result.token, result.maxAgeSec);
    if (result.otpChallengeToken) {
      attachOtpChallengeCookie(res, result.otpChallengeToken);
    }
    return res;
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Unable to complete registration. Please retry.' },
      { status: 500 }
    );
  }
}
