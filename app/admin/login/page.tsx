'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export default function AdminLoginPage() {
  const router = useRouter();
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passphrase }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Passphrase tidak valid.');
        return;
      }
      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server otentikasi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface/60 px-4 pt-24 pb-12 sm:pt-28">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-accent">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-primary">
            Portal Verifikator ALMANTARA
          </h1>
          <p className="mt-1.5 text-sm text-text-muted">
            Masuk menggunakan passphrase koordinator angkatan / administrator.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Passphrase Verifikator"
            type="password"
            placeholder="Masukkan passphrase admin..."
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            required
          />

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memverifikasi...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Masuk ke Dashboard
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
