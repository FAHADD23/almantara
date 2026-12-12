import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { memorySubmissionSchema } from '@/lib/validations';

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Layanan basis data Supabase belum dikonfigurasi.' },
      { status: 503 }
    );
  }

  try {
    const raw = await request.json();
    const parsed = memorySubmissionSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validasi pengiriman arsip gagal.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const { data, error } = await supabase
      .from('memory_submissions')
      .insert({
        submitter_name: payload.submitter_name,
        graduation_year: payload.graduation_year,
        caption: payload.caption,
        photo_url: payload.photo_url,
        status: 'pending',
      })
      .select('id, status')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}
