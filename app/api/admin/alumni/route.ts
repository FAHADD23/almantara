import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { VerificationStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authorized = await isAdminAuthenticated();
  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Supabase Service Role belum dikonfigurasi.' },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const year = searchParams.get('year');
  const q = searchParams.get('q');

  let query = supabase
    .from('alumni_profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('verification_status', status);
  }

  if (year && year !== 'all') {
    const parsedYear = Number(year);
    if (!Number.isNaN(parsedYear)) {
      query = query.eq('graduation_year', parsedYear);
    }
  }

  if (q && q.trim()) {
    const term = q.trim().replace(/[%_]/g, '\\$&');
    query = query.or(
      `full_name.ilike.%${term}%,institution_or_company.ilike.%${term}%,city.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] }, { status: 200 });
}

export async function PATCH(request: Request) {
  const authorized = await isAdminAuthenticated();
  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Supabase Service Role belum dikonfigurasi.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id : '';
    if (!id) {
      return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
    }

    const updates: {
      verification_status?: VerificationStatus;
      avatar_url?: string | null;
    } = {};

    if (body?.verification_status !== undefined) {
      const status = body.verification_status as VerificationStatus;
      if (!['pending', 'approved', 'rejected'].includes(status)) {
        return NextResponse.json({ error: 'Status tidak valid.' }, { status: 400 });
      }
      updates.verification_status = status;
    }

    if (body?.avatar_url !== undefined) {
      updates.avatar_url =
        typeof body.avatar_url === 'string' && body.avatar_url.trim()
          ? body.avatar_url.trim()
          : null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada perubahan yang dikirim.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('alumni_profiles')
      .update(updates)
      .eq('id', id)
      .select('id, verification_status, avatar_url')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}
