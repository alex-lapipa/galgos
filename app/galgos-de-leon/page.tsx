import Image from 'next/image';
import Link from 'next/link';
import { AssociationLink } from '@/components/SitePrivacy';
import styles from '@/components/SiteShell.module.css';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'Galgos de León · La historia de Tinka y Gypsy',
  'Galgos de León rescató a Tinka y Gypsy. Gracias a su labor, hoy viven con nosotros y son la alegría de cada día.',
  '/galgos-de-leon',
);

export default function GalgosDeLeon() {
  return <main className={styles.page}>
    <p><Link href="/">Inicio</Link> / Galgos de León</p>
    <h1>Galgos de León</h1>
    <p className={styles.lead}>Galgos de León rescató a Tinka y Gypsy, nuestros galgos. Gracias a su labor, hoy viven con nosotros y son la alegría de cada día.</p>
    <p>Gracias a todo el equipo de Galgos de León por haberlos salvado y por seguir rescatando, acogiendo y buscando hogar para otros galgos.</p>
    <figure className={styles.tributePhoto}>
      <Image src="/images/galgos-miramonte.webp" width={1440} height={763}
        sizes="(max-width: 860px) 100vw, 800px"
        alt="Tinka y Gypsy en pleno salto sobre el césped en Miramonte." />
      <figcaption>Tinka y Gypsy en Miramonte.</figcaption>
    </figure>
    <p><AssociationLink>Conocer la asociación Galgos de León</AssociationLink></p>
  </main>;
}
