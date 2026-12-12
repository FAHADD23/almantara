import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminIndexPage() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect('/admin/dashboard');
  }
  redirect('/admin/login');
}
