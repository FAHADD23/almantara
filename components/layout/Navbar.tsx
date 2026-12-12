'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { MobileDrawer } from './MobileDrawer';
import { AlmantaraLogo } from '@/components/ui/AlmantaraLogo';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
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
      className={`sticky top-0 z-40 border-b border-white/15 bg-primary/80 text-white shadow-lg shadow-primary/10 backdrop-blur-md transition-transform duration-300 ease-out ${
        visible || drawerOpen ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <AlmantaraLogo className="h-9 w-9" />
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-wide text-white">
              ALMANTARA
            </span>
            <span className="block text-[11px] font-medium text-white/80">
              Alumni MAN 5 Jakarta
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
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
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'text-accent'
                    : 'text-white/85 hover:text-accent'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/pendataan"
            className="hidden rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-[#111827] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b59344] hover:shadow active:scale-[0.98] sm:inline-flex"
          >
            Daftar / Pendataan
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex items-center justify-center rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
          >
            <Menu className="h-6 w-6" />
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
