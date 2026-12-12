'use client';

import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { MemorySubmissionForm } from '@/components/forms/MemorySubmissionForm';

export function MemoryArchiveBanner() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-surface p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-[#7a5f1e]">
                <Camera className="h-3.5 w-3.5" />
                Arsip Visual Lintas Angkatan
              </span>
              <h2 className="font-display text-2xl font-bold text-primary sm:text-3xl">
                Punya Dokumentasi Kenangan Masa Madrasah?
              </h2>
              <p className="text-sm leading-relaxed text-text-muted sm:text-base">
                Bantu lengkapi arsip sejarah ALMANTARA dengan mengirimkan foto
                kegiatan ekstrakurikuler, wisuda, atau reuni angkatan Anda di
                MAN 5 Jakarta untuk dikurasi tim admin.
              </p>
            </div>

            <Button
              type="button"
              variant="accent"
              size="lg"
              onClick={() => setOpen(true)}
              className="shrink-0"
            >
              <Camera className="h-4 w-4" />
              Unggah Foto Kenangan Angkatan
            </Button>
          </div>
        </div>
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Unggah Foto Kenangan Angkatan"
      >
        <MemorySubmissionForm />
      </Modal>
    </>
  );
}
