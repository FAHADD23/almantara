# ALMANTARA — Jejaring Resmi Alumni MAN 5 Jakarta

Platform jejaring resmi Ikatan Alumni MAN 5 Jakarta (ALMANTARA) yang dibangun dengan arsitektur **Cloud-First** menggunakan Next.js 14 (App Router), TypeScript, Tailwind CSS, dan Supabase BaaS.

## Fitur Utama

- **Beranda (`/`)**: Hero section tipografis dengan watermark vektor resmi ALMANTARA, bilah pencarian cepat, pita statistik real-time, tiga pilar program, serta modal kontribusi arsip kenangan angkatan.
- **Pendataan Alumni (`/pendataan`)**: Formulir pendaftaran 3 tahap (Data Akademik, Aktivitas Terkini, Privasi & Kontak) dengan validasi Zod & React Hook Form. Data tersimpan dengan status awal `pending`.
- **Direktori Alumni (`/direktori` & `/direktori/[id]`)**: Pencarian teks bebas, filter angkatan, jurusan, domisili, dan toggle mentor. Nomor WhatsApp & email disembunyikan sepenuhnya dari payload publik.
- **Pojok Mentoring (`/mentoring`)**: Direktori khusus relawan mentor (`willing_to_mentor = true`) beserta panduan kontak & etika bagi siswa kelas XII dan guru BK.
- **Agenda & Kabar (`/agenda`)**: Papan pengumuman tipografis dengan badge kategori (`Reuni`, `Kabar Alumni`, `Peluang Karir`, `Sosial`).
- **Portal Admin (`/admin/login` & `/admin/dashboard`)**: Otentikasi passphrase berbasis cookie HMAC HttpOnly, tabel verifikasi (`Approve` / `Reject`), filter angkatan/status, serta ekspor CSV (`/api/export`).

## Langkah Setup & Deployment (Cloud-First)

1. **Siapkan Proyek Supabase Cloud**
   - Buat proyek baru di [Supabase](https://supabase.com).
   - Buka **SQL Editor**, salin seluruh isi file `supabase/migrations/20250101_init.sql`, lalu jalankan.
2. **Konfigurasi Variabel Lingkungan**
   - Salin `.env.example` menjadi konfigurasi Environment Variables pada dashboard **Vercel** atau **Cloudflare Pages**:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `NEXT_PUBLIC_SITE_URL` (domain publik, mis. `https://almantara.vercel.app`)
     - `ADMIN_PASSPHRASE_SECRET` (kunci rahasia kuat untuk login admin & signing sesi)
3. **Deploy ke Vercel**
   - Hubungkan repositori Git ke Vercel.
   - Konfigurasi build dan security headers sudah tersedia pada `vercel.json`.
