'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  Download,
  LogOut,
  RefreshCw,
  Loader2,
  Search,
  Megaphone,
  Users,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AdminAlumniProfile,
  Announcement,
  AnnouncementCategory,
  VerificationStatus,
} from '@/lib/types';
import { formatDateID, getGraduationYears } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

const STATUS_BADGE: Record<
  VerificationStatus,
  { label: string; variant: 'warning' | 'success' | 'danger' }
> = {
  pending: { label: 'Menunggu (Tersembunyi)', variant: 'warning' },
  approved: { label: 'Tampil di Umum', variant: 'success' },
  rejected: { label: 'Disembunyikan', variant: 'danger' },
};

const CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  reuni: 'Reuni',
  kabar_alumni: 'Kabar Alumni',
  karir: 'Peluang Karir',
  sosial: 'Sosial & Madrasah',
};

export function AdminDashboardClient() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'alumni' | 'informasi'>('alumni');

  // Alumni state
  const [rows, setRows] = useState<AdminAlumniProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);

  // Announcements state
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [infoTitle, setInfoTitle] = useState('');
  const [infoCategory, setInfoCategory] =
    useState<AnnouncementCategory>('kabar_alumni');
  const [infoDate, setInfoDate] = useState('');
  const [infoContent, setInfoContent] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const years = getGraduationYears();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (yearFilter !== 'all') params.set('year', yearFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`/api/admin/alumni?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Gagal memuat data alumni.');
        return;
      }
      setRows(json.data ?? []);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, yearFilter, searchQuery, router]);

  const loadAnnouncements = useCallback(async () => {
    setLoadingInfo(true);
    try {
      const res = await fetch('/api/admin/announcements', { cache: 'no-store' });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      if (res.ok) {
        setAnnouncements(json.data ?? []);
      }
    } finally {
      setLoadingInfo(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (activeTab === 'informasi') {
      loadAnnouncements();
    }
  }, [activeTab, loadAnnouncements]);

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
        setRows((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, verification_status: nextStatus } : r
          )
        );
      } else {
        const json = await res.json();
        setError(json?.error || 'Gagal memperbarui visibilitas.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleAdminPhotoUpload(
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran foto maksimal 2MB.');
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError('Supabase client belum tersedia.');
      return;
    }

    setUploadingPhotoId(id);
    setError(null);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `avatar-${id}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('alumni-avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) {
        setError('Gagal mengunggah foto ke penyimpanan Supabase.');
        return;
      }

      const { data: urlData } = supabase.storage
        .from('alumni-avatars')
        .getPublicUrl(fileName);

      const res = await fetch('/api/admin/alumni', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, avatar_url: urlData.publicUrl }),
      });

      if (res.ok) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === id ? { ...r, avatar_url: urlData.publicUrl } : r
          )
        );
      } else {
        const json = await res.json();
        setError(json?.error || 'Gagal menyimpan URL foto.');
      }
    } finally {
      setUploadingPhotoId(null);
    }
  }

  async function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setSavingInfo(true);
    setInfoMessage(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: infoTitle,
          category: infoCategory,
          event_date: infoDate || null,
          content: infoContent,
          is_published: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Gagal menyimpan informasi.');
        return;
      }
      setInfoTitle('');
      setInfoDate('');
      setInfoContent('');
      setInfoMessage('Informasi berhasil diterbitkan ke halaman /agenda.');
      await loadAnnouncements();
    } finally {
      setSavingInfo(false);
    }
  }

  async function handleToggleAnnouncement(id: string, isPublished: boolean) {
    const res = await fetch('/api/admin/announcements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_published: isPublished }),
    });
    if (res.ok) {
      await loadAnnouncements();
    }
  }

  async function handleDeleteAnnouncement(id: string) {
    const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await loadAnnouncements();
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
            Panel Pengurus &amp; Koordinator Angkatan
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-primary sm:text-3xl">
            Dashboard Admin ALMANTARA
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

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('alumni')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'alumni'
              ? 'bg-primary text-white'
              : 'bg-surface text-text-muted hover:text-primary'
          }`}
        >
          <Users className="h-4 w-4" />
          Data Alumni &amp; Visibilitas Umum ({rows.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('informasi')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'informasi'
              ? 'bg-primary text-white'
              : 'bg-surface text-text-muted hover:text-primary'
          }`}
        >
          <Megaphone className="h-4 w-4" />
          Kelola Informasi &amp; Agenda
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {activeTab === 'alumni' ? (
        <>
          {/* Filter Bar */}
          <Card className="mt-5 bg-surface p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, instansi, atau kota..."
                    className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-text-main focus:border-primary focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter visibilitas publik"
                  className="rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-text-main focus:border-primary focus:outline-none"
                >
                  <option value="all">Semua Status</option>
                  <option value="approved">Tampil di Umum</option>
                  <option value="pending">Menunggu Verifikasi</option>
                  <option value="rejected">Disembunyikan</option>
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

          {/* Table */}
          <Card className="mt-5 overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-12 text-sm text-text-muted">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Memuat data alumni...
              </div>
            ) : rows.length === 0 ? (
              <div className="p-12 text-center text-sm text-text-muted">
                Tidak ada data alumni pada filter ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-gray-200 bg-surface text-xs font-semibold uppercase tracking-wider text-text-muted">
                    <tr>
                      <th className="px-4 py-3.5">Alumni &amp; Foto</th>
                      <th className="px-4 py-3.5">Angkatan</th>
                      <th className="px-4 py-3.5">Aktivitas &amp; Domisili</th>
                      <th className="px-4 py-3.5">Kontak (Privat)</th>
                      <th className="px-4 py-3.5">Visibilitas Umum</th>
                      <th className="px-4 py-3.5 text-right">Kontrol Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rows.map((row) => {
                      const badge = STATUS_BADGE[row.verification_status];
                      const busy = updatingId === row.id;
                      const isPublic = row.verification_status === 'approved';
                      const uploadingThis = uploadingPhotoId === row.id;
                      return (
                        <tr
                          key={row.id}
                          className="odd:bg-white even:bg-surface/50 hover:bg-surface"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              {row.avatar_url ? (
                                <img
                                  src={row.avatar_url}
                                  alt={row.full_name}
                                  className="h-9 w-9 shrink-0 rounded-full border border-accent object-cover"
                                />
                              ) : (
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-bold text-primary">
                                  {row.full_name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-text-main">
                                  {row.full_name}
                                </p>
                                <p className="text-[11px] text-gray-400">
                                  {formatDateID(row.created_at)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-primary">
                              {row.graduation_year}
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
                            <p className="truncate max-w-[180px]">
                              Email: {row.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap justify-end gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-primary/25 bg-white px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-surface">
                                {uploadingThis ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Upload className="h-3.5 w-3.5" />
                                )}
                                <span>{row.avatar_url ? 'Ganti Foto' : 'Foto'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploadingThis}
                                  onChange={(e) =>
                                    handleAdminPhotoUpload(row.id, e)
                                  }
                                />
                              </label>

                              {isPublic ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="danger"
                                  disabled={busy}
                                  onClick={() =>
                                    handleStatusChange(row.id, 'rejected')
                                  }
                                >
                                  <EyeOff className="h-3.5 w-3.5" />
                                  Sembunyikan
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={busy}
                                  onClick={() =>
                                    handleStatusChange(row.id, 'approved')
                                  }
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  Tampilkan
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
        </>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          {/* Form Tambah Informasi */}
          <Card className="p-6 lg:col-span-2">
            <h2 className="font-display text-xl font-bold text-primary">
              Tambah Informasi Baru
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Informasi yang diterbitkan langsung muncul di halaman Informasi
              (/agenda).
            </p>

            <form onSubmit={handleCreateAnnouncement} className="mt-5 space-y-4">
              <Input
                label="Judul Informasi *"
                placeholder="Contoh: Undangan Halal Bihalal Akbar ALMANTARA"
                value={infoTitle}
                onChange={(e) => setInfoTitle(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="info-cat"
                  className="block text-sm font-medium text-text-main"
                >
                  Kategori *
                </label>
                <select
                  id="info-cat"
                  value={infoCategory}
                  onChange={(e) =>
                    setInfoCategory(e.target.value as AnnouncementCategory)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none"
                >
                  <option value="reuni">Reuni</option>
                  <option value="kabar_alumni">Kabar Alumni</option>
                  <option value="karir">Peluang Karir</option>
                  <option value="sosial">Sosial &amp; Madrasah</option>
                </select>
              </div>

              <Input
                label="Tanggal Kegiatan (Opsional)"
                type="date"
                value={infoDate}
                onChange={(e) => setInfoDate(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="info-content"
                  className="block text-sm font-medium text-text-main"
                >
                  Isi Informasi *
                </label>
                <textarea
                  id="info-content"
                  rows={5}
                  required
                  placeholder="Tulis detail informasi, lokasi, waktu, atau tautan penting..."
                  value={infoContent}
                  onChange={(e) => setInfoContent(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {infoMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  {infoMessage}
                </div>
              )}

              <Button
                type="submit"
                variant="accent"
                className="w-full"
                disabled={savingInfo}
              >
                {savingInfo ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Terbitkan Informasi
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Daftar Informasi */}
          <Card className="p-6 lg:col-span-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-primary">
                Daftar Informasi ({announcements.length})
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={loadAnnouncements}
                disabled={loadingInfo}
              >
                <RefreshCw
                  className={`h-4 w-4 ${loadingInfo ? 'animate-spin' : ''}`}
                />
                Muat Ulang
              </Button>
            </div>

            {loadingInfo ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-text-muted">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                Memuat daftar informasi...
              </div>
            ) : announcements.length === 0 ? (
              <p className="py-12 text-center text-sm text-text-muted">
                Belum ada informasi yang dibuat.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-200 bg-surface/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="primary">
                            {CATEGORY_LABELS[item.category]}
                          </Badge>
                          <Badge
                            variant={item.is_published ? 'success' : 'warning'}
                          >
                            {item.is_published ? 'Terbit' : 'Disembunyikan'}
                          </Badge>
                        </div>
                        <h3 className="font-display text-base font-bold text-text-main">
                          {item.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleToggleAnnouncement(
                              item.id,
                              !item.is_published
                            )
                          }
                        >
                          {item.is_published ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Sembunyikan
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Terbitkan
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteAnnouncement(item.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-text-muted">
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
