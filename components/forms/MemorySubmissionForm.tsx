'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Upload } from 'lucide-react';
import {
  memorySubmissionSchema,
  type MemorySubmissionInput,
} from '@/lib/validations';
import { getGraduationYears } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface MemorySubmissionFormProps {
  onSuccess?: () => void;
}

export function MemorySubmissionForm({ onSuccess }: MemorySubmissionFormProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const years = getGraduationYears();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MemorySubmissionInput>({
    resolver: zodResolver(memorySubmissionSchema),
    defaultValues: {
      submitter_name: '',
      graduation_year: 2020,
      caption: '',
      photo_url: '',
    },
  });

  const photoUrl = watch('photo_url');

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setUploadNotice(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      setUploadNotice('Ukuran berkas maksimal 4MB.');
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setUploadNotice(
        'Penyimpanan cloud belum dikonfigurasi. Anda dapat menempelkan URL foto publik secara langsung.'
      );
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `memory-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from('cohort-memories')
        .upload(fileName, file, { upsert: false });

      if (error) {
        setUploadNotice(
          'Gagal mengunggah berkas. Pastikan bucket cohort-memories aktif atau isi URL foto.'
        );
        return;
      }

      const { data } = supabase.storage
        .from('cohort-memories')
        .getPublicUrl(fileName);
      setValue('photo_url', data.publicUrl, { shouldValidate: true });
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(data: MemorySubmissionInput) {
    setSubmitError(null);
    try {
      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json?.error || 'Gagal mengirim arsip kenangan.');
        return;
      }
      setDone(true);
      if (onSuccess) onSuccess();
    } catch {
      setSubmitError('Terjadi gangguan jaringan saat mengirim data.');
    }
  }

  if (done) {
    return (
      <div className="space-y-3 py-4 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-secondary" />
        <h4 className="font-display text-lg font-bold text-primary">
          Arsip Kenangan Diterima
        </h4>
        <p className="text-sm text-text-muted">
          Terima kasih atas kontribusi dokumentasi Anda. Tim admin ALMANTARA
          akan mengkurasi foto sebelum ditampilkan di arsip angkatan.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Nama Pengirim *"
        placeholder="Nama lengkap Anda"
        error={errors.submitter_name?.message}
        {...register('submitter_name')}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="memory-year"
          className="block text-sm font-medium text-text-main"
        >
          Tahun Angkatan *
        </label>
        <select
          id="memory-year"
          className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          {...register('graduation_year')}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              Angkatan {y}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="memory-caption"
          className="block text-sm font-medium text-text-main"
        >
          Keterangan Momen / Acara *
        </label>
        <textarea
          id="memory-caption"
          rows={3}
          placeholder="Contoh: Kegiatan Malam Bina Iman dan Taqwa Angkatan 2018 di lapangan MAN 5 Jakarta."
          className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          {...register('caption')}
        />
        {errors.caption && (
          <p className="text-xs font-medium text-red-600">
            {errors.caption.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-text-main">
          Unggah Foto Kenangan atau Masukkan URL *
        </label>
        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary/25 bg-surface px-3.5 py-2 text-xs font-medium text-primary hover:bg-primary/5">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? 'Mengunggah...' : 'Unggah Berkas'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
            />
          </label>
          {photoUrl && (
            <span className="truncate text-xs text-secondary">
              Foto siap dikirim
            </span>
          )}
        </div>
        <Input
          placeholder="https://..."
          error={errors.photo_url?.message}
          {...register('photo_url')}
        />
        {uploadNotice && (
          <p className="text-xs text-amber-700">{uploadNotice}</p>
        )}
      </div>

      {submitError && (
        <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
          {submitError}
        </p>
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="accent" disabled={isSubmitting || uploading}>
          {isSubmitting ? 'Mengirim...' : 'Kirim Arsip Kenangan'}
        </Button>
      </div>
    </form>
  );
}
