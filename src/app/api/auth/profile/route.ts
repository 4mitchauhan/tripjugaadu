import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSessionUser } from '@/lib/auth/cookies';
import { persistAuthUsersAsync, updateUserAccount } from '@/lib/auth/serverStore';

export async function PATCH(req: NextRequest) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'Please sign in to update your profile.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const result = updateUserAccount(sessionUser.id, {
      fullName: body.fullName,
      phone: body.phone,
      avatarUrl: body.avatarUrl,
      onboardingCompleted: body.onboardingCompleted,
      profile: body.profile,
      preferences: body.preferences,
    });

    if (!result.ok) {
      return NextResponse.json(
        { code: 'UPDATE_FAILED', message: result.message },
        { status: result.status }
      );
    }

    await persistAuthUsersAsync();

    return NextResponse.json({
      status: 'success',
      user: result.user,
    });
  } catch {
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Failed to update profile.' },
      { status: 500 }
    );
  }
}
