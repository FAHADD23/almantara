'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { MobileDrawer } from './MobileDrawer';
import { AlmantaraLogo } from '@/components/ui/AlmantaraLogo';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/kenal-alumni', label: 'Kenal Alumni' },
  { href: '/pendataan', label: 'Pendataan Alumni' },
  { href: '/agenda', label: 'Informasi' },
];

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 60) {
        setVisible(true);
      } else if (currentY > lastScrollY.current + 6) {
        setVisible(false);
      } else if (currentY < lastScrollY.current - 6) {
        setVisible(true);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 transition-transform duration-300 ease-out sm:top-4 sm:px-6 ${
        visible || drawerOpen ? 'translate-y-0' : '-translate-y-24'
      }`}
    >
      <div className="pointer-events-auto flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-white/60 bg-white/80 px-2.5 py-2 text-text-main shadow-[0_8px_32px_rgba(24,76,44,0.16)] ring-1 ring-primary/10 backdrop-blur-xl sm:w-auto sm:gap-8 sm:px-3">
        <Link href="/" className="group flex items-center gap-2.5 pl-0.5">
          <AlmantaraLogo className="h-9 w-9" />
          <span className="font-display text-base font-bold tracking-wide text-primary sm:hidden">
            ALMANTARA
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-5 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-sm transition-colors ${
                  active
                    ? 'font-semibold text-primary'
                    : 'font-medium text-text-main/75 hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/pendataan"
            className="hidden rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-secondary active:scale-[0.98] sm:inline-flex"
          >
            Daftar / Pendataan
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex items-center justify-center rounded-full p-2 text-primary transition-colors hover:bg-primary/10 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        links={NAV_LINKS}
        pathname={pathname}
      />
    </header>
  );
}
