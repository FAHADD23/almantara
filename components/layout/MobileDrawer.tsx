'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, ArrowRight } from 'lucide-react';
import { AlmantaraLogo } from '@/components/ui/AlmantaraLogo';

interface NavLinkItem {
  href: string;
  label: string;
}

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  links: NavLinkItem[];
  pathname: string;
}

export function MobileDrawer({
  open,
  onClose,
  links,
  pathname,
}: MobileDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 animate-fade-in bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <nav
        aria-label="Navigasi seluler"
        className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] animate-slide-in-right flex-col bg-primary p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-2.5">
            <AlmantaraLogo className="h-8 w-8" />
            <div className="leading-tight">
              <p className="font-display text-base font-bold tracking-wide">
                ALMANTARA
              </p>
              <p className="text-[11px] text-white/75">Alumni MAN 5 Jakarta</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="mt-6 flex-1 space-y-1.5">
          {links.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white/15 text-accent'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="border-t border-white/15 pt-4">
          <Link
            href="/pendataan"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-[#111827] hover:bg-[#b59344]"
          >
            Daftar / Pendataan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>
    </div>
  );
}
