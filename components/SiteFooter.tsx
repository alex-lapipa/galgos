import Link from 'next/link';
import { siteName, siteWordmark } from '@/lib/site';
import { AssociationLink, ConsentControls } from './SitePrivacy';
import styles from './SiteShell.module.css';

const links = [
  ['La PIPA', 'https://lapipa.ai/'],
  ['Alex Lawton', 'https://alexlawton.io/'],
  ['Miramonte', 'https://miramonte.io/'],
  ['Alex Lawton en LinkedIn', 'https://www.linkedin.com/in/alexlawtonnewness/'],
] as const;

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <div>
          <Link className={styles.brand} href="/" aria-label={siteName}>{siteWordmark}</Link>
          <p>Un archivo abierto sobre el Galgo Español.</p>
        </div>
        <div>
          <h2>Galgos de León</h2>
          <Link className={styles.permanent} href="/galgos-de-leon">Galgos de León · Tinka y Gypsy</Link>
          <AssociationLink>Asociación Galgos de León</AssociationLink>
        </div>
        <div>
          <h2>Enlaces</h2>
          {links.map(([label, url]) => <a href={url} key={url}>{label}</a>)}
        </div>
        <div>
          <h2>Privacidad</h2>
          <Link href="/privacidad">Política de privacidad</Link>
          <Link href="/cookies">Cookies</Link>
          <ConsentControls />
        </div>
      </div>
    </footer>
  );
}
