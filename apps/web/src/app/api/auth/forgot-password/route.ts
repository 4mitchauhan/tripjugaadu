import { NextRequest, NextResponse } from 'next/server';
import { findUserByIdentifier, issueOtpChallenge } from '@/lib/auth/serverStore';
import { validateEmail, validatePhone } from '@/lib/auth/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim() : '';

    if (!identifier) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Enter your registered email address or mobile number.' },
        { status: 400 }
      );
    }

    const isEmail = identifier.includes('@');
    if (isEmail ? !validateEmail(identifier) : !validatePhone(identifier)) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Please enter a valid email address or mobile number.' },
        { status: 400 }
      );
    }

    const user = findUserByIdentifier(identifier);
    let devOtpPreview: string | undefined;

    if (user) {
      const otpRes = issueOtpChallenge({
        identifier,
        channel: isEmail ? 'email' : 'phone',
        purpose: 'reset',
      });
      if (!otpRes.ok) {
        return NextResponse.json(
          { code: otpRes.code, message: otpRes.message },
          { status: otpRes.status }
        );
      }
      devOtpPreview = otpRes.devOtpPreview;
    }

    // Security requirement: never disclose whether the account exists
    return NextResponse.json({
      status: 'success',
      message:
        'If an account matches that email or mobile number, a 6-digit reset verification code has been sent.',
      expiresInSec: 300,
      devOtpPreview,
    });
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Unable to initiate password reset.' },
      { status: 500 }
    );
  }
}
