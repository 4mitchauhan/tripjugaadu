import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getAuthenticatedSessionUser } from '@/lib/auth/cookies';
import { deleteUserAccount, persistAuthUsersAsync } from '@/lib/auth/serverStore';

export async function DELETE(req: NextRequest) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password) {
      return NextResponse.json(
        { message: 'Please confirm your password before deleting your account.' },
        { status: 400 }
      );
    }

    const result = deleteUserAccount(sessionUser.id, password);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }

    await persistAuthUsersAsync();

    const res = NextResponse.json({
      status: 'success',
      message: 'Your TripJugaadu account has been permanently deleted.',
    });
    clearSessionCookie(res);
    return res;
  } catch {
    return NextResponse.json({ message: 'Unable to delete account.' }, { status: 500 });
  }
}
