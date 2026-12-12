import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { escapeCsvCell } from '@/lib/utils';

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
  const statusFilter = searchParams.get('status');
  const yearFilter = searchParams.get('year');

  let query = supabase
    .from('alumni_profiles')
    .select(
      'id, full_name, nickname, graduation_year, major, current_status, institution_or_company, field_or_study_program, city, whatsapp, email, social_link, willing_to_mentor, willing_to_receive_info, verification_status, created_at'
    )
    .order('graduation_year', { ascending: false })
    .order('full_name', { ascending: true });

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('verification_status', statusFilter);
  }

  if (yearFilter && yearFilter !== 'all') {
    const parsedYear = Number(yearFilter);
    if (!Number.isNaN(parsedYear)) {
      query = query.eq('graduation_year', parsedYear);
    }
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    'ID',
    'Nama Lengkap',
    'Nama Panggilan',
    'Tahun Kelulusan',
    'Jurusan Madrasah',
    'Status Saat Ini',
    'Institusi / Perusahaan',
    'Bidang / Program Studi',
    'Kota Domisili',
    'Nomor WhatsApp',
    'Email',
    'Tautan Sosial',
    'Siap Mentoring',
    'Bersedia Info Agenda',
    'Status Verifikasi',
    'Tanggal Daftar',
  ];

  const rows = (data ?? []).map((row) => [
    row.id,
    row.full_name,
    row.nickname ?? '',
    row.graduation_year,
    row.major,
    row.current_status,
    row.institution_or_company,
    row.field_or_study_program,
    row.city,
    row.whatsapp,
    row.email,
    row.social_link ?? '',
    row.willing_to_mentor ? 'Ya' : 'Tidak',
    row.willing_to_receive_info ? 'Ya' : 'Tidak',
    row.verification_status,
    row.created_at,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((line) => line.map(escapeCsvCell).join(','))
      .join('\r\n');

  const filename = `almantara-alumni-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
