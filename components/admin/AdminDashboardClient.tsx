'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  X,
  Download,
  LogOut,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import type { AdminAlumniProfile, VerificationStatus } from '@/lib/types';
import { formatDateID, getGraduationYears } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const STATUS_BADGE: Record<
  VerificationStatus,
  { label: string; variant: 'warning' | 'success' | 'danger' }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
};

export function AdminDashboardClient() {
  const router = useRouter();
  const [rows, setRows] = useState<AdminAlumniProfile[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const years = getGraduationYears();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (yearFilter !== 'all') params.set('year', yearFilter);

      const res = await fetch(`/api/admin/alumni?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Gagal memuat data pendaftar.');
        return;
      }
      setRows(json.data ?? []);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, yearFilter, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleStatusChange(
    id: string,
    nextStatus: VerificationStatus
  ) {
    setUpdatingId(id);
    try {
      const res = await fetch('/api/admin/alumni', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, verification_status: nextStatus }),
      });
      if (res.ok) {
        await loadData();
      } else {
        const json = await res.json();
        setError(json?.error || 'Gagal memperbarui status.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  }

  const exportUrl = `/api/export?status=${encodeURIComponent(
    statusFilter
  )}&year=${encodeURIComponent(yearFilter)}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-12 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Panel Verifikator &amp; Koordinator Angkatan
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-primary sm:text-3xl">
            Dashboard Verifikasi Alumni
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={exportUrl}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-[#b59344]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>

          <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="mt-6 bg-surface p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status verifikasi"
              className="rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-text-main focus:border-primary focus:outline-none"
            >
              <option value="pending">Antrean Pending</option>
              <option value="approved">Sudah Disetujui (Approved)</option>
              <option value="rejected">Ditolak (Rejected)</option>
              <option value="all">Semua Status</option>
            </select>

            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter tahun kelulusan"
              className="rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-text-main focus:border-primary focus:outline-none"
            >
              <option value="all">Semua Angkatan</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  Angkatan {y}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </Button>
        </div>
      </Card>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <Card className="mt-6 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-text-muted">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            Memuat data pendaftar...
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-sm text-text-muted">
            Tidak ada data pendaftar pada filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-surface text-xs font-semibold uppercase tracking-wider text-text-muted">
                <tr>
                  <th className="px-4 py-3.5">Alumni</th>
                  <th className="px-4 py-3.5">Angkatan &amp; Jurusan</th>
                  <th className="px-4 py-3.5">Aktivitas &amp; Domisili</th>
                  <th className="px-4 py-3.5">Kontak Verifikasi</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => {
                  const badge = STATUS_BADGE[row.verification_status];
                  const busy = updatingId === row.id;
                  return (
                    <tr
                      key={row.id}
                      className="odd:bg-white even:bg-surface/50 hover:bg-surface"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-text-main">
                          {row.full_name}
                        </p>
                        {row.nickname && (
                          <p className="text-xs text-text-muted">
                            Panggilan: {row.nickname}
                          </p>
                        )}
                        <p className="mt-0.5 text-[11px] text-gray-400">
                          Daftar: {formatDateID(row.created_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-primary">
                          Angkatan {row.graduation_year}
                        </p>
                        <p className="text-xs text-text-muted">{row.major}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-text-main">
                          {row.institution_or_company}
                        </p>
                        <p className="text-xs text-text-muted">
                          {row.field_or_study_program} &bull; {row.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-muted">
                        <p>WA: {row.whatsapp}</p>
                        <p>Email: {row.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          {row.verification_status !== 'approved' && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={busy}
                              onClick={() =>
                                handleStatusChange(row.id, 'approved')
                              }
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                          )}
                          {row.verification_status !== 'rejected' && (
                            <Button
                              type="button"
                              size="sm"
                              variant="danger"
                              disabled={busy}
                              onClick={() =>
                                handleStatusChange(row.id, 'rejected')
                              }
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
