import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BarChart3,
  MapPin,
  ShieldCheck,
  Users,
  UserPlus,
  Briefcase,
} from 'lucide-react';
import {
  fetchKenalAlumniSummary,
  fetchPublicAlumni,
} from '@/lib/supabase/data';
import { FilterBar } from '@/components/alumni/FilterBar';
import { CardAlumni } from '@/components/alumni/CardAlumni';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Kenal Alumni',
  description:
    'Dashboard Kenal Alumni MAN 5 Jakarta: sebaran angkatan, wilayah domisili, dan profil publik terverifikasi dengan perlindungan privasi ketat.',
};

export const dynamic = 'force-dynamic';

interface KenalAlumniPageProps {
  searchParams: {
    q?: string;
    year?: string;
    major?: string;
    city?: string;
    mentor?: string;
  };
}

export default async function KenalAlumniPage({
  searchParams,
}: KenalAlumniPageProps) {
  const q = searchParams.q ?? '';
  const year = searchParams.year ?? 'all';
  const major = searchParams.major ?? 'all';
  const city = searchParams.city ?? '';
  const mentorOnly = searchParams.mentor === 'true';

  const [summary, alumniList] = await Promise.all([
    fetchKenalAlumniSummary(),
    fetchPublicAlumni({ q, year, major, city, mentorOnly }),
  ]);

  const maxDecadeCount = Math.max(
    1,
    ...summary.byDecade.map((d) => d.count)
  );
  const maxCityCount = Math.max(
    1,
    ...summary.topCities.map((c) => c.count)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Jejaring Lintas Angkatan
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-primary sm:text-4xl">
            Dashboard Kenal Alumni
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
            Mengenal sebaran alumni MAN 5 Jakarta dari angkatan 1990 hingga
            2026 berdasarkan institusi, profesi, dan domisili.
          </p>
        </div>

        <Link
          href="/pendataan"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-[#111827] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b59344] active:scale-[0.98]"
        >
          <UserPlus className="h-4 w-4" />
          Daftarkan Diri
        </Link>
      </div>

      {/* Privacy Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/15 bg-surface p-4 text-xs leading-relaxed text-text-muted sm:text-sm">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <span className="font-semibold text-primary">
            Perlindungan Privasi Data Aktif:
          </span>{' '}
          Nomor WhatsApp, alamat rumah lengkap, dan alamat email pribadi alumni{' '}
          <strong className="text-text-main">
            disembunyikan sepenuhnya
          </strong>{' '}
          dan tidak pernah dikirim ke halaman publik.
        </div>
      </div>

      {/* Visual Analytics Summary */}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {/* Sebaran Dekade Angkatan */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-primary">
              Sebaran Dekade Angkatan
            </h2>
            <BarChart3 className="h-4 w-4 text-secondary" />
          </div>
          <div className="mt-4 space-y-3">
            {summary.byDecade.map((item) => {
              const pct = Math.round((item.count / maxDecadeCount) * 100);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-text-main">
                      Angkatan {item.label}
                    </span>
                    <span className="font-mono font-semibold text-primary">
                      {item.count} alumni
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Domisili */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-primary">
              Sebaran Wilayah Teratas
            </h2>
            <MapPin className="h-4 w-4 text-secondary" />
          </div>
          <div className="mt-4 space-y-3">
            {summary.topCities.map((item) => {
              const pct = Math.round((item.count / maxCityCount) * 100);
              return (
                <div key={item.city} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="truncate text-text-main">{item.city}</span>
                    <span className="font-mono font-semibold text-secondary">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-secondary transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Profesi / Aktivitas */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-primary">
              Aktivitas &amp; Profesi Utama
            </h2>
            <Briefcase className="h-4 w-4 text-secondary" />
          </div>
          <div className="mt-4 space-y-2.5">
            {summary.topStatuses.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-2.5 text-xs"
              >
                <span className="truncate font-medium text-text-main">
                  {item.status}
                </span>
                <span className="ml-2 shrink-0 rounded-full bg-accent/20 px-2.5 py-0.5 font-mono font-semibold text-[#7a5f1e]">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Filter & Directory Grid */}
      <div className="mt-8">
        <FilterBar
          initialQuery={q}
          initialYear={year}
          initialMajor={major}
          initialCity={city}
          initialMentorOnly={mentorOnly}
          basePath="/kenal-alumni"
        />
      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-text-muted">
        <span>
          Menampilkan{' '}
          <strong className="text-text-main">{alumniList.length}</strong> dari{' '}
          <strong className="text-text-main">{summary.total}</strong> alumni
          terverifikasi
        </span>
      </div>

      {alumniList.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-primary/25 bg-surface p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-secondary/70" />
          <h2 className="mt-3 font-display text-xl font-bold text-primary">
            Belum Ada Profil yang Cocok
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            Coba ubah kata kunci pencarian atau pilih rentang angkatan lain.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {alumniList.map((alumni) => (
            <CardAlumni key={alumni.id} alumni={alumni} />
          ))}
        </div>
      )}
    </div>
  );
}
