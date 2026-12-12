'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { getGraduationYears } from '@/lib/utils';

export function QuickSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');
  const years = getGraduationYears();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (year !== 'all') params.set('year', year);
    const qs = params.toString();
    router.push(qs ? `/direktori?${qs}` : '/direktori');
  }

  return (
    <form
      onSubmit={handleSearch}
      className="mt-8 flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-white p-2.5 shadow-xl sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama alumni, kampus, atau instansi..."
          className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-text-main placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      <select
        value={year}
        onChange={(e) => setYear(e.target.value)}
        aria-label="Pilih tahun kelulusan"
        className="rounded-xl border border-gray-200 bg-surface px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none sm:w-44"
      >
        <option value="all">Semua Angkatan</option>
        {years.map((y) => (
          <option key={y} value={String(y)}>
            Angkatan {y}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#b59344]"
      >
        Cari Alumni
      </button>
    </form>
  );
}
