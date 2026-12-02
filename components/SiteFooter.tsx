import Image from 'next/image';
import Link from 'next/link';
import { siteName, siteWordmark } from '@/lib/site';
import { AssociationLink, ConsentControls } from './SitePrivacy';
import styles from './SiteShell.module.css';

const links = [
  ['La PIPA', 'https://lapipa.ai/'],
  ['ReMotive Media', 'https://www.remotivemedia.com/'],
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
          <Link className={`${styles.permanent} ${styles.footerTribute}`} href="/galgos-de-leon">
            <Image src="/images/galgos-miramonte.webp" width={1440} height={763}
              sizes="208px" alt="" />
            <span>Galgos de León · Tinka y Gypsy</span>
          </Link>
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
