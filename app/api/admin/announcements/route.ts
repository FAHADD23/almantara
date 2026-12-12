import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AnnouncementCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES: AnnouncementCategory[] = [
  'reuni',
  'kabar_alumni',
  'karir',
  'sosial',
];

export async function GET() {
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

  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] }, { status: 200 });
}

export async function POST(request: Request) {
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
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const content = typeof body?.content === 'string' ? body.content.trim() : '';
    const category = body?.category as AnnouncementCategory;
    const eventDate =
      typeof body?.event_date === 'string' && body.event_date.trim()
        ? body.event_date.trim()
        : null;
    const isPublished = body?.is_published !== false;

    if (title.length < 3 || content.length < 5 || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: 'Judul, kategori, dan isi informasi wajib diisi dengan benar.' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title,
        category,
        content,
        event_date: eventDate,
        is_published: isPublished,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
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
    const isPublished = Boolean(body?.is_published);

    if (!id) {
      return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('announcements')
      .update({ is_published: isPublished })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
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
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  }

  const { error } = await supabase.from('announcements').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
