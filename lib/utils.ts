const AVATAR_PALETTE = ['#184C2C', '#3C7A47', '#C6A454'] as const;

/**
 * Extracts up to 2 uppercase initials from the first two words of a full name.
 * Example: "Ahmad Fauzi" -> "AF"
 */
export function getInitials(fullName: string): string {
  const words = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'AL';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Deterministically selects an ALMANTARA palette color from a string hash.
 */
export function getDeterministicAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

/**
 * Resolves the active site URL dynamically without hardcoding localhost.
 */
export function getSiteUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return '';
}

/**
 * Formats an ISO date string into a readable Indonesian date.
 */
export function formatDateID(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Escapes a value for safe CSV cell output.
 */
export function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  const sanitized = str.replace(/\r?\n/g, ' ');
  if (/[",]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

/**
 * Generates graduation year options from 1995 to 2026 descending.
 */
export function getGraduationYears(start = 1990, end = 2026): number[] {
  const years: number[] = [];
  for (let y = end; y >= start; y -= 1) {
    years.push(y);
  }
  return years;
}

export const MAJOR_OPTIONS = [
  'IPA',
  'IPS',
  'Keagamaan',
  'Bahasa',
  'Kurikulum Merdeka',
] as const;

export const CURRENT_STATUS_OPTIONS = [
  'Mahasiswa / Studi Lanjut',
  'Pegawai Swasta',
  'ASN / BUMN',
  'Profesional / Wiraswasta',
  'Lainnya',
] as const;

/**
 * Ensures social_link never leaks emails, phone numbers, or WA-only notes publicly.
 */
export function sanitizePublicSocialLink(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Block emails
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return null;
  }
  // Block phone numbers (8+ digits)
  if (/\d{8,}/.test(trimmed.replace(/[\s-]/g, ''))) {
    return null;
  }
  const low = trimmed.toLowerCase();
  if (['wa', 'whatsapp', 'watsapp', 'watsaf', 'hanya menggunakan wa', 'wa aja', 'iya', '0'].includes(low)) {
    return null;
  }
  return trimmed;
}
