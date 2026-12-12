import { z } from 'zod';

export const alumniStep1Schema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(120, 'Nama lengkap maksimal 120 karakter'),
  nickname: z
    .string()
    .trim()
    .max(60, 'Nama panggilan maksimal 60 karakter')
    .optional()
    .or(z.literal('')),
  graduation_year: z.coerce
    .number()
    .int('Tahun kelulusan harus berupa angka bulat')
    .min(1990, 'Tahun kelulusan minimal 1990')
    .max(2035, 'Tahun kelulusan maksimal 2035'),
  major: z.string().trim().min(2, 'Pilih peminatan / jurusan madrasah'),
});

export const alumniStep2Schema = z.object({
  current_status: z.string().trim().min(2, 'Pilih status aktivitas saat ini'),
  institution_or_company: z
    .string()
    .trim()
    .min(2, 'Nama institusi / perusahaan / usaha wajib diisi')
    .max(150, 'Maksimal 150 karakter'),
  field_or_study_program: z
    .string()
    .trim()
    .min(2, 'Bidang pekerjaan / jurusan kuliah wajib diisi')
    .max(150, 'Maksimal 150 karakter'),
  city: z
    .string()
    .trim()
    .min(2, 'Kota & provinsi domisili wajib diisi')
    .max(100, 'Maksimal 100 karakter'),
});

export const alumniStep3Schema = z.object({
  whatsapp: z
    .string()
    .trim()
    .min(9, 'Nomor WhatsApp minimal 9 digit')
    .max(20, 'Nomor WhatsApp maksimal 20 digit')
    .regex(/^[+0-9\s-]+$/, 'Format nomor WhatsApp tidak valid'),
  email: z
    .string()
    .trim()
    .email('Format alamat email tidak valid')
    .max(120, 'Email maksimal 120 karakter'),
  social_link: z
    .string()
    .trim()
    .url('Tautan harus berupa URL valid (mis. https://linkedin.com/in/...)')
    .optional()
    .or(z.literal('')),
  willing_to_mentor: z.boolean().default(false),
  willing_to_receive_info: z.boolean().default(true),
  avatar_url: z.string().optional().nullable(),
});

export const alumniRegistrationSchema = alumniStep1Schema
  .merge(alumniStep2Schema)
  .merge(alumniStep3Schema);

export type AlumniRegistrationInput = z.infer<typeof alumniRegistrationSchema>;

export const memorySubmissionSchema = z.object({
  submitter_name: z
    .string()
    .trim()
    .min(2, 'Nama pengirim minimal 2 karakter')
    .max(100, 'Nama pengirim maksimal 100 karakter'),
  graduation_year: z.coerce
    .number()
    .int()
    .min(1990, 'Tahun angkatan minimal 1990')
    .max(2035, 'Tahun angkatan maksimal 2035'),
  caption: z
    .string()
    .trim()
    .min(5, 'Keterangan foto minimal 5 karakter')
    .max(300, 'Keterangan foto maksimal 300 karakter'),
  photo_url: z.string().url('URL foto tidak valid'),
});

export type MemorySubmissionInput = z.infer<typeof memorySubmissionSchema>;
