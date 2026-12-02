import { NextRequest, NextResponse } from 'next/server';
import {
  ensureAuthHydrated,
  findUserByIdentifier,
  issueOtpChallenge,
} from '@/lib/auth/serverStore';
import { attachOtpChallengeCookie } from '@/lib/auth/cookies';
import { sendOtpEmail } from '@/lib/auth/email';
import { OtpPurpose } from '@/lib/auth/types';

export async function POST(req: NextRequest) {
  try {
    await ensureAuthHydrated();
    const body = await req.json().catch(() => null);
    if (!body || typeof body.identifier !== 'string') {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Email or phone number is required.' },
        { status: 400 }
      );
    }

    const identifier = body.identifier.trim();
    const channel: 'email' | 'phone' = identifier.includes('@') ? 'email' : 'phone';
    const purpose: OtpPurpose = body.purpose || 'login';
    const existingUser = findUserByIdentifier(identifier);

    if (purpose === 'login' && !existingUser) {
      return NextResponse.json(
        {
          code: 'ACCOUNT_NOT_FOUND',
          message: 'No TripJugaadu account found for that mobile number or email. Please sign up first.',
        },
        { status: 404 }
      );
    }

    const result = issueOtpChallenge({ identifier, channel, purpose });
    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, message: result.message },
        { status: result.status }
      );
    }

    let emailSent = false;
    let emailNotice: string | undefined;

    if (channel === 'email') {
      const emailRes = await sendOtpEmail({
        to: identifier,
        code: result.code,
        purpose,
        recipientName: existingUser?.fullName,
      });
      emailSent = emailRes.sent;
      if (!emailRes.sent) {
        if (process.env.RESEND_API_KEY?.trim() && process.env.NODE_ENV === 'production') {
          return NextResponse.json(
            {
              code: 'EMAIL_DELIVERY_FAILED',
              message: emailRes.error || 'Failed to send verification email.',
            },
            { status: 502 }
          );
        }
        emailNotice = emailRes.error;
      }
    }

    const res = NextResponse.json({
      status: 'success',
      channel,
      emailSent,
      emailNotice,
      expiresInSec: result.expiresInSec,
      devOtpPreview: result.devOtpPreview,
    });
    attachOtpChallengeCookie(res, result.challengeToken, result.expiresInSec);
    return res;
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Failed to send verification code.' },
      { status: 500 }
    );
  }
}
