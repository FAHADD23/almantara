'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { getGraduationYears, MAJOR_OPTIONS } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface FilterBarProps {
  initialQuery?: string;
  initialYear?: string;
  initialMajor?: string;
  initialCity?: string;
  initialMentorOnly?: boolean;
  basePath?: string;
}

export function FilterBar({
  initialQuery = '',
  initialYear = 'all',
  initialMajor = 'all',
  initialCity = '',
  initialMentorOnly = false,
  basePath = '/direktori',
}: FilterBarProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [year, setYear] = useState(initialYear);
  const [major, setMajor] = useState(initialMajor);
  const [city, setCity] = useState(initialCity);
  const [mentorOnly, setMentorOnly] = useState(initialMentorOnly);

  const years = getGraduationYears();

  function applyFilters(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (year && year !== 'all') params.set('year', year);
    if (major && major !== 'all') params.set('major', major);
    if (city.trim()) params.set('city', city.trim());
    if (mentorOnly) params.set('mentor', 'true');

    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function resetFilters() {
    setQ('');
    setYear('all');
    setMajor('all');
    setCity('');
    setMentorOnly(false);
    router.push(basePath);
  }

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl border border-primary/15 bg-surface p-4 sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama alumni, panggilan, kampus, atau instansi..."
            className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-text-main placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          aria-label="Filter tahun angkatan"
          className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">Semua Angkatan</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              Angkatan {y}
            </option>
          ))}
        </select>

        <select
          value={major}
          onChange={(e) => setMajor(e.target.value)}
          aria-label="Filter jurusan madrasah"
          className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">Semua Jurusan</option>
          {MAJOR_OPTIONS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Filter kota/negara domisili..."
            className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-text-main placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-56"
          />

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-text-main">
            <input
              type="checkbox"
              checked={mentorOnly}
              onChange={(e) => setMentorOnly(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            Hanya Tampilkan Mentor Karir/Kuliah
          </label>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button type="submit" variant="primary" size="sm">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Terapkan Filter
          </Button>
        </div>
      </div>
    </form>
  );
}
