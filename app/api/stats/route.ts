import { NextResponse } from 'next/server';
import { fetchPublicStats } from '@/lib/supabase/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await fetchPublicStats();
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memuat statistik ALMANTARA.' },
      { status: 500 }
    );
  }
}
