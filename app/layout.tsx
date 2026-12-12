import type { Metadata } from 'next';
import { Poppins, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

export const metadata: Metadata = {
  title: {
    default: 'ALMANTARA — Jejaring Resmi Alumni MAN 5 Jakarta',
    template: '%s | ALMANTARA MAN 5 Jakarta',
  },
  description:
    'Satu Akar, Ribuan Jejak. Wadah silaturahmi terpadu, direktori alumni terverifikasi, agenda reuni, dan pojok mentoring siswa MAN 5 Jakarta.',
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  icons: {
    icon: '/images/logo/logo-almantara.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${playfair.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-bg text-text-main font-sans antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
