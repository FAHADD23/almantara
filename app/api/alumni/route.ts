import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { alumniRegistrationSchema } from '@/lib/validations';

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
    const parsed = alumniRegistrationSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validasi formulir gagal.',
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const { data, error } = await supabase
      .from('alumni_profiles')
      .insert({
        full_name: payload.full_name,
        nickname: payload.nickname || null,
        graduation_year: payload.graduation_year,
        major: payload.major,
        current_status: payload.current_status,
        institution_or_company: payload.institution_or_company,
        field_or_study_program: payload.field_or_study_program,
        city: payload.city,
        whatsapp: payload.whatsapp,
        email: payload.email,
        social_link: payload.social_link || null,
        willing_to_mentor: payload.willing_to_mentor,
        willing_to_receive_info: payload.willing_to_receive_info,
        avatar_url: payload.avatar_url || null,
        verification_status: 'pending',
      })
      .select('id, full_name, graduation_year, verification_status')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
}
