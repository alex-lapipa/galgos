import { Suspense } from 'react';
import { SurfaceNavigation } from '@/components/SurfaceNavigation';
import { ProductPolish } from '@/components/ProductPolish';
import { SiteFooter } from '@/components/SiteFooter';
import { PrivacyBanner, SiteAnalytics } from '@/components/SitePrivacy';

export function ArchiveShell({ children }: { children: React.ReactNode }) {
  return <>
    <ProductPolish />
    <aside className="rail" />
    <div className="shell">
      <Suspense fallback={null}><SurfaceNavigation /></Suspense>
      <PrivacyBanner />
      <div className="surface-transition" id="research-main" tabIndex={-1}>{children}</div>
      <SiteFooter />
      <SiteAnalytics />
    </div>
  </>;
}
