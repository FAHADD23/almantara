import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpenCheck, Sparkles, MessageSquareHeart } from 'lucide-react';
import { fetchPublicAlumni } from '@/lib/supabase/data';
import { CardAlumni } from '@/components/alumni/CardAlumni';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Pojok Mentoring',
  description:
    'Daftar relawan mentor alumni MAN 5 Jakarta yang siap membimbing siswa kelas XII dan sesama alumni menuju perguruan tinggi dan dunia kerja.',
};

export const dynamic = 'force-dynamic';

export default async function MentoringPage() {
  const mentors = await fetchPublicAlumni({ mentorOnly: true });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="rounded-3xl bg-primary p-7 text-white sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Pemberdayaan Generasi MAN 5 Jakarta
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          Pojok Mentoring Studi &amp; Karir
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
          Wadah bagi siswa kelas XII, guru BK MAN 5 Jakarta, dan sesama alumni
          untuk menemukan kakak tingkat yang siap berbagi pengalaman seleksi
          perguruan tinggi (UI, UIN Jakarta, ITB, UNJ, UGM, dan lainnya) maupun
          wawasan dunia kerja.
        </p>
      </div>

      {/* Panduan Kontak & Etika Komunikasi */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card className="bg-surface p-5">
          <div className="flex items-start gap-3">
            <BookOpenCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-display text-lg font-bold text-primary">
                Panduan untuk Siswa &amp; Guru BK
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Gunakan daftar mentor di bawah ini untuk memetakan alumni sesuai
                kampus atau bidang karier tujuan. Buka profil mentor untuk
                mengakses tautan profesional (LinkedIn/Instagram) atau ajukan
                permohonan kontak melalui Koordinator BK &amp; Pengurus ALMANTARA.
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-surface p-5">
          <div className="flex items-start gap-3">
            <MessageSquareHeart className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
            <div>
              <h2 className="font-display text-lg font-bold text-primary">
                Etika Menghubungi Mentor
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Awali pesan dengan salam, sebutkan nama lengkap, kelas/angkatan di
                MAN 5 Jakarta, serta pertanyaan spesifik mengenai jurusan atau
                karier agar diskusi berlangsung efektif dan santun.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-primary">
          Relawan Mentor Terverifikasi ({mentors.length})
        </h2>
        <Link
          href="/pendataan"
          className="text-sm font-semibold text-secondary hover:underline"
        >
          Daftar sebagai Mentor &rarr;
        </Link>
      </div>

      {mentors.length === 0 ? (
        <Card className="mt-6 bg-surface p-10 text-center">
          <p className="text-sm text-text-muted">
            Belum ada mentor terverifikasi yang tercatat saat ini. Alumni dapat
            mencentang opsi kesediaan mentor saat mengisi{' '}
            <Link href="/pendataan" className="font-semibold text-primary underline">
              formulir pendataan
            </Link>
            .
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <CardAlumni key={mentor.id} alumni={mentor} />
          ))}
        </div>
      )}
    </div>
  );
}
