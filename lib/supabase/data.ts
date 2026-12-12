import { createServerSupabaseClient } from './server';
import type {
  AlmantaraStats,
  Announcement,
  PublicAlumniProfile,
} from '@/lib/types';

/**
 * Explicit public projection: NEVER includes whatsapp or email.
 */
export const PUBLIC_ALUMNI_COLUMNS =
  'id, full_name, nickname, graduation_year, major, current_status, institution_or_company, field_or_study_program, city, social_link, willing_to_mentor, avatar_url, verification_status, created_at';

const EMPTY_STATS: AlmantaraStats = {
  total_alumni: 0,
  total_cohorts: 0,
  min_year: null,
  max_year: null,
  total_institutions: 0,
  total_cities: 0,
  total_mentors: 0,
};

export async function fetchPublicStats(): Promise<AlmantaraStats> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return EMPTY_STATS;

  const { data, error } = await supabase.rpc('get_almantara_stats');
  if (error || !data) {
    return EMPTY_STATS;
  }

  return {
    total_alumni: Number(data.total_alumni ?? 0),
    total_cohorts: Number(data.total_cohorts ?? 0),
    min_year: data.min_year ? Number(data.min_year) : null,
    max_year: data.max_year ? Number(data.max_year) : null,
    total_institutions: Number(data.total_institutions ?? 0),
    total_cities: Number(data.total_cities ?? 0),
    total_mentors: Number(data.total_mentors ?? 0),
  };
}

export interface AlumniFilterParams {
  q?: string;
  year?: string;
  major?: string;
  city?: string;
  mentorOnly?: boolean;
}

export async function fetchPublicAlumni(
  filters: AlumniFilterParams = {}
): Promise<PublicAlumniProfile[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from('alumni_profiles')
    .select(PUBLIC_ALUMNI_COLUMNS)
    .eq('verification_status', 'approved')
    .order('graduation_year', { ascending: false })
    .order('full_name', { ascending: true });

  if (filters.year && filters.year !== 'all') {
    const yearNum = Number(filters.year);
    if (!Number.isNaN(yearNum)) {
      query = query.eq('graduation_year', yearNum);
    }
  }

  if (filters.major && filters.major !== 'all') {
    query = query.eq('major', filters.major);
  }

  if (filters.city && filters.city !== 'all') {
    query = query.ilike('city', `%${filters.city}%`);
  }

  if (filters.mentorOnly) {
    query = query.eq('willing_to_mentor', true);
  }

  if (filters.q && filters.q.trim()) {
    const term = filters.q.trim().replace(/[%_]/g, '\\$&');
    query = query.or(
      `full_name.ilike.%${term}%,nickname.ilike.%${term}%,institution_or_company.ilike.%${term}%,city.ilike.%${term}%`
    );
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as PublicAlumniProfile[];
}

export async function fetchPublicAlumniById(
  id: string
): Promise<PublicAlumniProfile | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('alumni_profiles')
    .select(PUBLIC_ALUMNI_COLUMNS)
    .eq('id', id)
    .eq('verification_status', 'approved')
    .single();

  if (error || !data) return null;
  return data as PublicAlumniProfile;
}

export async function fetchPublishedAnnouncements(): Promise<Announcement[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('announcements')
    .select('id, title, category, content, event_date, is_published, created_at')
    .eq('is_published', true)
    .order('event_date', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as Announcement[];
}
