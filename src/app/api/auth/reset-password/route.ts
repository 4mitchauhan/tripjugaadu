import { NextRequest, NextResponse } from 'next/server';
import {
  completePasswordReset,
  ensureAuthHydrated,
  persistAuthUsersAsync,
} from '@/lib/auth/serverStore';
import { clearSessionCookie } from '@/lib/auth/cookies';

export async function POST(req: NextRequest) {
  try {
    await ensureAuthHydrated();
    const body = await req.json().catch(() => null);
    if (!body || typeof body.resetToken !== 'string' || typeof body.newPassword !== 'string') {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Reset token and new password are required.' },
        { status: 400 }
      );
    }

    const result = completePasswordReset({
      resetToken: body.resetToken,
      newPassword: body.newPassword,
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: result.code, message: result.message },
        { status: result.status }
      );
    }

    await persistAuthUsersAsync();

    const res = NextResponse.json({
      status: 'success',
      message: 'Your password has been updated. Sign in with your new credentials.',
    });
    clearSessionCookie(res);
    return res;
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Unable to reset password right now.' },
      { status: 500 }
    );
  }
}
