import React from 'react';
import type { Metadata } from 'next';
import { MultiStepRegistration } from '@/components/forms/MultiStepRegistration';

export const metadata: Metadata = {
  title: 'Pendataan Alumni',
  description:
    'Formulir pendataan resmi alumni MAN 5 Jakarta. Isi data akademik, aktivitas terkini, dan kesediaan mentoring dalam 3 tahap ringkas.',
};

export default function PendataanPage() {
  return (
    <div className="bg-surface/60 pt-24 pb-12 sm:pt-28 sm:pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="inline-block rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            Sensus &amp; Jejaring Alumni MAN 5 Jakarta
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-primary sm:text-4xl">
            Formulir Pendataan Alumni
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-text-muted sm:text-base">
            Lengkapi data diri Anda dalam 3 langkah ringan. Setiap data akan
            diverifikasi oleh koordinator angkatan sebelum tampil di direktori
            publik.
          </p>
        </div>

        <MultiStepRegistration />
      </div>
    </div>
  );
}
