import { NextRequest, NextResponse } from 'next/server';
import { findUserByIdentifier, issueOtpChallenge } from '@/lib/auth/serverStore';
import { OtpPurpose } from '@/lib/auth/types';

export async function POST(req: NextRequest) {
  try {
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

    if (purpose === 'login' && !findUserByIdentifier(identifier)) {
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

    return NextResponse.json({
      status: 'success',
      channel,
      expiresInSec: result.expiresInSec,
      devOtpPreview: result.devOtpPreview,
    });
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Failed to send verification code.' },
      { status: 500 }
    );
  }
}
