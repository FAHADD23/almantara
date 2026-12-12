import { createServerSupabaseClient } from './server';
import { sanitizePublicSocialLink } from '@/lib/utils';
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
  return (data as PublicAlumniProfile[]).map((item) => ({
    ...item,
    social_link: sanitizePublicSocialLink(item.social_link),
  }));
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
  const profile = data as PublicAlumniProfile;
  return {
    ...profile,
    social_link: sanitizePublicSocialLink(profile.social_link),
  };
}

export interface KenalAlumniSummary {
  total: number;
  byDecade: { label: string; count: number }[];
  topCities: { city: string; count: number }[];
  topStatuses: { status: string; count: number }[];
}

export async function fetchKenalAlumniSummary(): Promise<KenalAlumniSummary> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { total: 0, byDecade: [], topCities: [], topStatuses: [] };
  }

  const { data, error } = await supabase
    .from('alumni_profiles')
    .select('graduation_year, city, current_status')
    .eq('verification_status', 'approved');

  if (error || !data) {
    return { total: 0, byDecade: [], topCities: [], topStatuses: [] };
  }

  const decadeBuckets: Record<string, number> = {
    '1990–1999': 0,
    '2000–2009': 0,
    '2010–2019': 0,
    '2020–2026': 0,
  };
  const cityCounts = new Map<string, number>();
  const statusCounts = new Map<string, number>();

  for (const row of data) {
    const y = Number(row.graduation_year);
    if (y >= 1990 && y <= 1999) decadeBuckets['1990–1999'] += 1;
    else if (y >= 2000 && y <= 2009) decadeBuckets['2000–2009'] += 1;
    else if (y >= 2010 && y <= 2019) decadeBuckets['2010–2019'] += 1;
    else if (y >= 2020) decadeBuckets['2020–2026'] += 1;

    const city = (row.city || 'Jakarta').trim();
    cityCounts.set(city, (cityCounts.get(city) || 0) + 1);

    const status = (row.current_status || 'Alumni').trim();
    statusCounts.set(status, (statusCounts.get(status) || 0) + 1);
  }

  return {
    total: data.length,
    byDecade: Object.entries(decadeBuckets).map(([label, count]) => ({
      label,
      count,
    })),
    topCities: Array.from(cityCounts.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    topStatuses: Array.from(statusCounts.entries())
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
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
