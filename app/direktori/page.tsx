import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Users, UserPlus } from 'lucide-react';
import { fetchPublicAlumni } from '@/lib/supabase/data';
import { FilterBar } from '@/components/alumni/FilterBar';
import { CardAlumni } from '@/components/alumni/CardAlumni';

export const metadata: Metadata = {
  title: 'Direktori Alumni',
  description:
    'Direktori resmi alumni MAN 5 Jakarta yang telah terverifikasi. Cari berdasarkan angkatan, jurusan, kota domisili, atau kesediaan mentoring.',
};

export const dynamic = 'force-dynamic';

interface DirektoriPageProps {
  searchParams: {
    q?: string;
    year?: string;
    major?: string;
    city?: string;
    mentor?: string;
  };
}

export default async function DirektoriPage({ searchParams }: DirektoriPageProps) {
  const q = searchParams.q ?? '';
  const year = searchParams.year ?? 'all';
  const major = searchParams.major ?? 'all';
  const city = searchParams.city ?? '';
  const mentorOnly = searchParams.mentor === 'true';

  const alumniList = await fetchPublicAlumni({
    q,
    year,
    major,
    city,
    mentorOnly,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Basis Data Terverifikasi
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-primary sm:text-4xl">
            Direktori Alumni ALMANTARA
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
            Menampilkan profil alumni MAN 5 Jakarta yang telah disetujui. Kontak
            pribadi (WhatsApp &amp; email) disembunyikan demi menjaga privasi.
          </p>
        </div>

        <Link
          href="/pendataan"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#b59344]"
        >
          <UserPlus className="h-4 w-4" />
          Daftarkan Diri
        </Link>
      </div>

      <FilterBar
        initialQuery={q}
        initialYear={year}
        initialMajor={major}
        initialCity={city}
        initialMentorOnly={mentorOnly}
        basePath="/direktori"
      />

      <div className="mt-6 flex items-center justify-between text-xs text-text-muted">
        <span>
          Menampilkan <strong className="text-text-main">{alumniList.length}</strong>{' '}
          alumni terverifikasi
        </span>
      </div>

      {alumniList.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-primary/25 bg-surface p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-secondary/70" />
          <h2 className="mt-3 font-display text-xl font-bold text-primary">
            Belum Ada Data Alumni yang Sesuai
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            Coba ubah kata kunci pencarian atau reset filter, atau jadilah
            perwakilan angkatan Anda dengan mengisi formulir pendataan.
          </p>
          <div className="mt-5">
            <Link
              href="/pendataan"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123b22]"
            >
              Isi Formulir Pendataan
            </Link>
          </div>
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
