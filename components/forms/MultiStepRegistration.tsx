'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Upload,
  ShieldCheck,
  Loader2,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import {
  alumniRegistrationSchema,
  type AlumniRegistrationInput,
} from '@/lib/validations';
import {
  CURRENT_STATUS_OPTIONS,
  MAJOR_OPTIONS,
  getGraduationYears,
} from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

const STEPS = [
  { id: 1, title: 'Data Akademik', subtitle: 'Identitas & Jejak Madrasah' },
  { id: 2, title: 'Aktivitas Terkini', subtitle: 'Karier, Kampus & Domisili' },
  { id: 3, title: 'Privasi & Kontak', subtitle: 'Verifikasi & Kontribusi' },
];

export function MultiStepRegistration() {
  const [step, setStep] = useState(1);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const years = getGraduationYears();

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AlumniRegistrationInput>({
    resolver: zodResolver(alumniRegistrationSchema),
    defaultValues: {
      full_name: '',
      nickname: '',
      graduation_year: 2020,
      major: 'IPA',
      current_status: 'Mahasiswa / Studi Lanjut',
      institution_or_company: '',
      field_or_study_program: '',
      city: '',
      whatsapp: '',
      email: '',
      social_link: '',
      willing_to_mentor: false,
      willing_to_receive_info: true,
      avatar_url: null,
    },
  });

  const selectedMajor = watch('major');

  async function handleNextStep() {
    if (step === 1) {
      const valid = await trigger([
        'full_name',
        'nickname',
        'graduation_year',
        'major',
      ]);
      if (valid) setStep(2);
    } else if (step === 2) {
      const valid = await trigger([
        'current_status',
        'institution_or_company',
        'field_or_study_program',
        'city',
      ]);
      if (valid) setStep(3);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 2MB.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setPhotoError('Berkas harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setPhotoError(
        'Penyimpanan Supabase belum aktif. Anda dapat melanjutkan tanpa foto (avatar inisial otomatis dibuat).'
      );
      return;
    }

    setUploadingPhoto(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `avatar-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('alumni-avatars')
        .upload(fileName, file, { upsert: false });

      if (uploadError) {
        setPhotoError(
          'Gagal mengunggah foto ke penyimpanan cloud. Anda tetap dapat mengirim formulir tanpa foto.'
        );
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('alumni-avatars')
        .getPublicUrl(fileName);

      setValue('avatar_url', publicUrlData.publicUrl);
      setPhotoPreview(publicUrlData.publicUrl);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function onSubmit(data: AlumniRegistrationInput) {
    setSubmitError(null);
    try {
      const res = await fetch('/api/alumni', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json?.error || 'Gagal menyimpan data pendaftaran.');
        return;
      }

      setSubmittedName(data.full_name);
    } catch {
      setSubmitError('Terjadi gangguan koneksi saat mengirim pendaftaran.');
    }
  }

  if (submittedName) {
    return (
      <Card className="mx-auto max-w-2xl animate-scale-in border-secondary/30 bg-surface p-6 text-center sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/15 text-secondary">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-primary">
          Pendaftaran Berhasil Dikirim
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Terima kasih, <strong className="text-text-main">{submittedName}</strong>.
          Data Anda telah tersimpan dengan status{' '}
          <span className="font-semibold text-primary">pending</span> dan sedang
          menunggu verifikasi dari Koordinator Angkatan ALMANTARA.
        </p>

        <div className="mt-6 rounded-2xl border border-secondary/25 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-primary">
            Langkah Selanjutnya: Gabung Grup WhatsApp Resmi
          </p>
          <p className="mt-1 text-xs leading-relaxed text-text-muted">
            Silakan bergabung ke grup WhatsApp alumni ALMANTARA MAN 5 Jakarta
            untuk informasi reuni, koordinasi angkatan, dan silaturahmi.
          </p>
          <a
            href="https://chat.whatsapp.com/DTBfMnP77uRGM3VHk09Kc1"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#184C2C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#123b22] active:scale-[0.98] sm:w-auto"
          >
            <MessageCircle className="h-4 w-4 text-accent" />
            Masuk Grup WhatsApp ALMANTARA
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="accent"
            onClick={() => {
              window.location.href = '/agenda';
            }}
          >
            Lihat Informasi Terbaru
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              window.location.href = '/';
            }}
          >
            Kembali ke Beranda
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl p-5 sm:p-8">
      {/* Stepper Header */}
      <nav aria-label="Tahapan formulir" className="mb-8">
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {STEPS.map((item) => {
            const isCurrent = step === item.id;
            const isDone = step > item.id;
            return (
              <li
                key={item.id}
                className={`rounded-xl border p-3 transition-colors ${
                  isCurrent
                    ? 'border-primary bg-surface'
                    : isDone
                    ? 'border-secondary/40 bg-secondary/5'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCurrent
                        ? 'bg-primary text-white'
                        : isDone
                        ? 'bg-secondary text-white'
                        : 'bg-gray-200 text-text-muted'
                    }`}
                  >
                    {item.id}
                  </span>
                  <span className="truncate text-xs font-semibold text-text-main sm:text-sm">
                    {item.title}
                  </span>
                </div>
                <p className="mt-1 hidden text-[11px] text-text-muted sm:block">
                  {item.subtitle}
                </p>
              </li>
            );
          })}
        </ol>
      </nav>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {step === 1 && (
          <div className="animate-fade-up space-y-4">
            <Input
              label="Nama Lengkap (beserta gelar jika ada) *"
              placeholder="Contoh: Ahmad Fauzi, S.Kom."
              error={errors.full_name?.message}
              {...register('full_name')}
            />

            <Input
              label="Nama Panggilan di MAN 5 Jakarta"
              placeholder="Contoh: Fauzi"
              error={errors.nickname?.message}
              {...register('nickname')}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="graduation_year"
                className="block text-sm font-medium text-text-main"
              >
                Tahun Kelulusan *
              </label>
              <select
                id="graduation_year"
                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('graduation_year')}
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    Angkatan {y}
                  </option>
                ))}
              </select>
              {errors.graduation_year && (
                <p className="text-xs font-medium text-red-600">
                  {errors.graduation_year.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-text-main">
                Peminatan / Jurusan Madrasah *
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {MAJOR_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                      selectedMajor === option
                        ? 'border-primary bg-surface font-semibold text-primary'
                        : 'border-gray-200 bg-white text-text-main hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value={option}
                      className="text-primary focus:ring-primary"
                      {...register('major')}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {errors.major && (
                <p className="text-xs font-medium text-red-600">
                  {errors.major.message}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-up space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="current_status"
                className="block text-sm font-medium text-text-main"
              >
                Status Utama Saat Ini *
              </label>
              <select
                id="current_status"
                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                {...register('current_status')}
              >
                {CURRENT_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.current_status && (
                <p className="text-xs font-medium text-red-600">
                  {errors.current_status.message}
                </p>
              )}
            </div>

            <Input
              label="Nama Institusi / Perusahaan / Usaha *"
              placeholder="Contoh: Universitas Indonesia / PT Telkom Indonesia"
              error={errors.institution_or_company?.message}
              {...register('institution_or_company')}
            />

            <Input
              label="Bidang Pekerjaan / Jurusan Kuliah *"
              placeholder="Contoh: Teknik Informatika / Analis Kebijakan Publik"
              error={errors.field_or_study_program?.message}
              {...register('field_or_study_program')}
            />

            <Input
              label="Kota & Provinsi Domisili Saat Ini *"
              placeholder="Contoh: Jakarta Utara, DKI Jakarta (atau negara jika di luar negeri)"
              error={errors.city?.message}
              {...register('city')}
            />
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-up space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-surface p-3.5 text-xs text-text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                Nomor WhatsApp dan alamat email{' '}
                <strong className="text-text-main">
                  tidak dipublikasikan secara terbuka
                </strong>{' '}
                di direktori publik. Data ini hanya digunakan untuk validasi
                koordinator angkatan dan komunikasi resmi ALMANTARA.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nomor WhatsApp *"
                placeholder="0812xxxxxxxx"
                error={errors.whatsapp?.message}
                {...register('whatsapp')}
              />
              <Input
                label="Alamat Email Aktif *"
                type="email"
                placeholder="nama@email.com"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <Input
              label="Tautan LinkedIn / Instagram (Opsional)"
              placeholder="https://linkedin.com/in/username"
              error={errors.social_link?.message}
              {...register('social_link')}
            />

            <div className="space-y-2.5 rounded-xl border border-gray-200 p-4">
              <p className="text-sm font-medium text-text-main">
                Pilihan Kesediaan Kontribusi
              </p>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  {...register('willing_to_mentor')}
                />
                <span>
                  Bersedia menjadi mentor berbagi pengalaman studi/karir untuk
                  adik kelas MAN 5 Jakarta.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-text-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  {...register('willing_to_receive_info')}
                />
                <span>
                  Bersedia menerima kabar agenda dan kegiatan sosial keumatan
                  ALMANTARA.
                </span>
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-main">
                Unggah Foto Profil (Opsional, maks. 2MB)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary/25 bg-surface px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/5">
                  {uploadingPhoto ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {uploadingPhoto ? 'Mengunggah...' : 'Pilih Foto Diri'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                </label>

                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Pratinjau foto profil"
                    className="h-12 w-12 rounded-full border border-accent object-cover"
                  />
                )}
                {!photoPreview && (
                  <span className="text-xs text-text-muted">
                    Jika dilewati, sistem otomatis membuat avatar inisial.
                  </span>
                )}
              </div>
              {photoError && (
                <p className="text-xs text-amber-700">{photoError}</p>
              )}
            </div>
          </div>
        )}

        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 pt-5">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => s - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </Button>
          ) : (
            <span className="text-xs text-text-muted">
              Estimasi pengisian &lt; 2 menit
            </span>
          )}

          {step < 3 ? (
            <Button type="button" variant="primary" onClick={handleNextStep}>
              Lanjut ke Tahap {step + 1}
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              variant="accent"
              disabled={isSubmitting || uploadingPhoto}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengirim Data...
                </>
              ) : (
                'Kirim Pendataan Alumni'
              )}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
