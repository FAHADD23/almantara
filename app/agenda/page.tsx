import React from 'react';
import type { Metadata } from 'next';
import { Calendar, Megaphone } from 'lucide-react';
import { fetchPublishedAnnouncements } from '@/lib/supabase/data';
import type { AnnouncementCategory } from '@/lib/types';
import { formatDateID } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Informasi',
  description:
    'Papan informasi resmi, agenda reuni angkatan, peluang karier, dan kabar sosial ALMANTARA MAN 5 Jakarta.',
};

export const dynamic = 'force-dynamic';

const CATEGORY_CONFIG: Record<
  AnnouncementCategory,
  { label: string; variant: 'primary' | 'secondary' | 'accent' | 'success' }
> = {
  reuni: { label: 'Reuni', variant: 'accent' },
  kabar_alumni: { label: 'Kabar Alumni', variant: 'primary' },
  karir: { label: 'Peluang Karir', variant: 'secondary' },
  sosial: { label: 'Sosial & Madrasah', variant: 'success' },
};

export default async function AgendaPage() {
  const announcements = await fetchPublishedAnnouncements();

  return (
    <div className="mx-auto max-w-5xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-14 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Papan Informasi Resmi
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-primary sm:text-4xl">
          Informasi &amp; Agenda ALMANTARA
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-muted sm:text-base">
          Informasi resmi kegiatan reuni, musyawarah ikatan alumni, peluang
          karier, dan aksi sosial keumatan keluarga besar MAN 5 Jakarta.
        </p>
      </div>

      {announcements.length === 0 ? (
        <Card className="bg-surface p-12 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-secondary/70" />
          <h2 className="mt-3 font-display text-xl font-bold text-primary">
            Belum Ada Pengumuman Terbaru
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            Agenda reuni dan kabar terbaru dari pengurus ALMANTARA maupun
            madrasah akan ditampilkan di halaman ini.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {announcements.map((item) => {
            const cat = CATEGORY_CONFIG[item.category] ?? {
              label: item.category,
              variant: 'primary' as const,
            };
            return (
              <Card key={item.id} className="p-6 hover:border-secondary/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={cat.variant}>{cat.label}</Badge>
                  {item.event_date && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
                      <Calendar className="h-3.5 w-3.5 text-secondary" />
                      {formatDateID(item.event_date)}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-display text-xl font-bold text-text-main sm:text-2xl">
                  {item.title}
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-text-muted">
                  {item.content}
                </p>
                <p className="mt-4 text-xs text-gray-400">
                  Diterbitkan pada {formatDateID(item.created_at)}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
