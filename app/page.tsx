import React from 'react';
import Link from 'next/link';
import {
  Users,
  CalendarDays,
  GraduationCap,
  MapPin,
  Building2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { fetchPublicStats } from '@/lib/supabase/data';
import { MemoryArchiveBanner } from '@/components/home/MemoryArchiveBanner';
import { Card } from '@/components/ui/Card';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const stats = await fetchPublicStats();

  const cohortRangeLabel =
    stats.min_year && stats.max_year
      ? stats.min_year === stats.max_year
        ? `${stats.min_year}`
        : `${stats.min_year} – ${stats.max_year}`
      : '1995 – 2026';

  const statItems = [
    {
      label: 'Total Alumni Terdata',
      value: stats.total_alumni.toLocaleString('id-ID'),
      sub: 'Profil terverifikasi',
      icon: Users,
    },
    {
      label: 'Rentang Angkatan',
      value: cohortRangeLabel,
      sub: `${stats.total_cohorts} angkatan aktif`,
      icon: CalendarDays,
    },
    {
      label: 'Kampus & Instansi',
      value: stats.total_institutions.toLocaleString('id-ID'),
      sub: 'Afiliasi studi & karier',
      icon: Building2,
    },
    {
      label: 'Sebaran Wilayah',
      value: stats.total_cities.toLocaleString('id-ID'),
      sub: 'Kota & negara domisili',
      icon: MapPin,
    },
  ];

  const pillars = [
    {
      number: '01',
      title: 'Pendataan Alumni Terpadu',
      description:
        'Menghimpun basis data resmi alumni MAN 5 Jakarta lintas angkatan secara akurat, ringkas, dan dengan perlindungan privasi bertingkat.',
      href: '/pendataan',
      cta: 'Isi Pendataan Alumni',
      icon: ShieldCheck,
    },
    {
      number: '02',
      title: 'Informasi & Agenda Berkala',
      description:
        'Pusat informasi pertemuan angkatan, musyawarah ikatan, kabar terbaru madrasah, serta silaturahmi akbar keluarga besar MAN 5 Jakarta.',
      href: '/agenda',
      cta: 'Lihat Informasi',
      icon: CalendarDays,
    },
    {
      number: '03',
      title: 'Sinergi & Pemberdayaan Generasi',
      description:
        'Mendorong alumni untuk turut berkontribusi membimbing adik kelas dan mendukung program sosial keumatan bersama almamater.',
      href: '/pendataan',
      cta: 'Daftarkan Kesediaan',
      icon: GraduationCap,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary text-white">
        {/* Vector Watermark Pattern (opacity 5-8%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "url('/patterns/watermark-almantara.svg')",
            backgroundSize: '160px 160px',
            backgroundRepeat: 'repeat',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-accent/40 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
              Platform Resmi Ikatan Alumni MAN 5 Jakarta
            </span>

            <h1
              style={{ animationDelay: '90ms' }}
              className="mt-6 animate-fade-up font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl"
            >
              Satu Akar, Ribuan Jejak.{' '}
              <span className="text-accent">
                Jejaring Resmi Alumni MAN 5 Jakarta
              </span>
            </h1>

            <p
              style={{ animationDelay: '180ms' }}
              className="mt-5 animate-fade-up text-base leading-relaxed text-white/85 sm:text-lg"
            >
              Menghubungkan alumni lintas dekade kelulusan dalam satu basis data
              terverifikasi untuk mempererat ukhuwah, mengabarkan agenda
              madrasah, dan membimbing generasi penerus menuju perguruan tinggi
              serta dunia kerja.
            </p>

            <div
              style={{ animationDelay: '260ms' }}
              className="mt-8 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <Link
                href="/pendataan"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-[#111827] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b59344] active:scale-[0.98] sm:w-auto"
              >
                Isi Pendataan Alumni (&lt; 2 menit)
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/agenda"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-[0.98] sm:w-auto"
              >
                Lihat Informasi Terbaru
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pita Statistik (Real-Time Impact Counter) */}
      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {statItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.label}
                className="animate-fade-up border-primary/15 bg-white p-4 shadow-md hover:-translate-y-1 hover:border-secondary/35 hover:shadow-lg sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-muted">
                    {item.label}
                  </span>
                  <Icon
                    className="h-4 w-4 shrink-0 text-secondary transition-transform duration-300"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  <span className="border-b-2 border-accent pb-0.5">
                    {item.value}
                  </span>
                </p>
                <p className="mt-2 text-xs text-text-muted">{item.sub}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Tiga Pilar Program ALMANTARA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-6 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Tiga Pilar Program
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-primary sm:text-3xl">
            Sinergi Alumni untuk Madrasah &amp; Generasi Penerus
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card
                key={pillar.number}
                className="group flex flex-col justify-between bg-white p-6 hover:-translate-y-1.5 hover:border-secondary/40 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-accent">
                      {pillar.number}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-accent">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-text-main">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-muted">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-4">
                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-secondary"
                  >
                    {pillar.cta}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Banner Kontribusi Arsip Angkatan */}
      <MemoryArchiveBanner />
    </div>
  );
}
