import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { fetchPublicAlumniById } from '@/lib/supabase/data';
import { AvatarFallback } from '@/components/alumni/AvatarFallback';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const dynamic = 'force-dynamic';

interface AlumniDetailPageProps {
  params: { id: string };
}

export default async function AlumniDetailPage({ params }: AlumniDetailPageProps) {
  const alumni = await fetchPublicAlumniById(params.id);

  if (!alumni) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
      <Link
        href="/kenal-alumni"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-secondary"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Kenal Alumni
      </Link>

      <Card className="mt-6 overflow-hidden border-primary/15">
        <div className="bg-primary px-6 py-8 text-white sm:px-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <AvatarFallback
              name={alumni.full_name}
              avatarUrl={alumni.avatar_url}
              size="lg"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-accent">
                  Angkatan {alumni.graduation_year}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium text-white">
                  Jurusan {alumni.major}
                </span>
                {alumni.willing_to_mentor && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-[#111827]">
                    <Sparkles className="h-3 w-3" />
                    Siap Mentoring
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl font-bold sm:text-3xl">
                {alumni.full_name}
              </h1>
              {alumni.nickname && (
                <p className="text-sm text-white/80">
                  Nama panggilan di madrasah: {alumni.nickname}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Aktivitas &amp; Domisili Terkini
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <div>
                  <p className="text-xs text-text-muted">Status Utama</p>
                  <p className="font-medium text-text-main">
                    {alumni.current_status}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <div>
                  <p className="text-xs text-text-muted">
                    Institusi / Perusahaan / Usaha
                  </p>
                  <p className="font-medium text-text-main">
                    {alumni.institution_or_company}
                  </p>
                  <p className="text-xs text-text-muted">
                    {alumni.field_or_study_program}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <div>
                  <p className="text-xs text-text-muted">Domisili Saat Ini</p>
                  <p className="font-medium text-text-main">{alumni.city}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Koneksi &amp; Perlindungan Privasi
            </h2>

            {alumni.social_link ? (
              /^https?:\/\//i.test(alumni.social_link) ? (
                <a
                  href={alumni.social_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-surface px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5"
                >
                  Kunjungi Profil Profesional / Sosial
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="rounded-xl border border-primary/20 bg-surface px-4 py-2.5 text-sm text-text-main">
                  <span className="text-xs text-text-muted">
                    Akun Sosial Media Publik:
                  </span>
                  <p className="mt-0.5 font-medium text-primary">
                    {alumni.social_link}
                  </p>
                </div>
              )
            ) : (
              <p className="text-sm text-text-muted">
                Alumni belum menautkan profil media sosial publik.
              </p>
            )}

            <div className="rounded-xl border border-primary/15 bg-surface p-4 text-xs leading-relaxed text-text-muted">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-primary">
                <ShieldCheck className="h-4 w-4" />
                <span>Privasi Kontak Terjaga</span>
              </div>
              Nomor WhatsApp dan alamat email tidak ditampilkan pada halaman
              publik. Untuk keperluan silaturahmi resmi atau mentoring siswa MAN
              5 Jakarta, silakan hubungi koordinator angkatan atau gunakan
              tautan profesional di atas.
            </div>

            {alumni.willing_to_mentor && (
              <Badge variant="accent">
                Tersedia sebagai mentor studi &amp; karier siswa MAN 5 Jakarta
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
