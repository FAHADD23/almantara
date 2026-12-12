import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-primary/15 bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo-almantara.svg"
                alt="Logo ALMANTARA"
                className="h-9 w-9"
              />
              <div>
                <p className="font-display text-lg font-bold tracking-wide">
                  ALMANTARA
                </p>
                <p className="text-xs text-white/75">
                  Ikatan Alumni MAN 5 Jakarta
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/80">
              Satu Akar, Ribuan Jejak. Menghubungkan alumni lintas angkatan,
              menjaga akurasi data, dan mendorong kontribusi nyata bagi siswa
              serta almamater MAN 5 Jakarta.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
              Navigasi Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li>
                <Link href="/direktori" className="hover:text-accent">
                  Direktori Alumni Terverifikasi
                </Link>
              </li>
              <li>
                <Link href="/pendataan" className="hover:text-accent">
                  Formulir Pendataan Alumni
                </Link>
              </li>
              <li>
                <Link href="/mentoring" className="hover:text-accent">
                  Pojok Mentoring Studi &amp; Karir
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="hover:text-accent">
                  Agenda Reuni &amp; Kabar Madrasah
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
              Tata Kelola &amp; Privasi
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Kontak pribadi (WhatsApp &amp; email) tidak pernah dipublikasikan
              secara terbuka dan hanya digunakan untuk verifikasi koordinator
              angkatan.
            </p>
            <div className="mt-4">
              <Link
                href="/admin/login"
                className="inline-flex items-center text-xs font-medium text-white/75 underline decoration-white/30 underline-offset-4 hover:text-accent"
              >
                Portal Verifikator / Admin
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} ALMANTARA — Ikatan Alumni MAN 5
            Jakarta.
          </p>
          <p>Ukhuwah &bull; Integritas Data &bull; Pemberdayaan Generasi</p>
        </div>
      </div>
    </footer>
  );
}
