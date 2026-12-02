import type { Metadata } from 'next';
import './globals.css';
import { ArchiveShell } from '@/components/ArchiveShell';
import { siteDescription, siteName, siteUrl } from '@/lib/site';

const noIndex = process.env.VERCEL_ENV === 'preview';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `Historia y cultura del Galgo Español · ${siteName}`, template: `%s · ${siteName}` },
  description: siteDescription,
  openGraph: { siteName, type: 'website', locale: 'es_ES' },
  robots: noIndex ? { index: false, follow: false } : undefined,
  verification: process.env.GALGOS_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GALGOS_GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><ArchiveShell>{children}</ArchiveShell></body></html>;
}
