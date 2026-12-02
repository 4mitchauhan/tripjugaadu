import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSessionUser } from '@/lib/auth/cookies';
import { changeUserPassword, persistAuthUsersAsync } from '@/lib/auth/serverStore';

export async function POST(req: NextRequest) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.currentPassword !== 'string' || typeof body.newPassword !== 'string') {
      return NextResponse.json(
        { message: 'Current and new passwords are required.' },
        { status: 400 }
      );
    }

    const result = changeUserPassword(
      sessionUser.id,
      body.currentPassword,
      body.newPassword
    );

    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }

    await persistAuthUsersAsync();

    return NextResponse.json({
      status: 'success',
      message: 'Password updated successfully.',
    });
  } catch {
    return NextResponse.json({ message: 'Unable to update password.' }, { status: 500 });
  }
}
