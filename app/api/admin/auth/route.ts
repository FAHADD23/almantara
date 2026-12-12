import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyPassphrase,
} from '@/lib/admin-auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const passphrase = typeof body?.passphrase === 'string' ? body.passphrase : '';

    if (!process.env.ADMIN_PASSPHRASE_SECRET) {
      return NextResponse.json(
        { error: 'ADMIN_PASSPHRASE_SECRET belum diatur di lingkungan server.' },
        { status: 503 }
      );
    }

    if (!verifyPassphrase(passphrase)) {
      return NextResponse.json(
        { error: 'Passphrase verifikator tidak sesuai.' },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    if (!token) {
      return NextResponse.json(
        { error: 'Gagal membuat sesi admin.' },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ ok: true }, { status: 200 });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
