import Image from 'next/image';
import Link from 'next/link';
import { AssociationLink } from '@/components/SitePrivacy';
import styles from '@/components/SiteShell.module.css';
import { pageMetadata, siteName } from '@/lib/site';

export const metadata = pageMetadata(
  `Galgos de León y la historia de ${siteName}`,
  'Un agradecimiento a la asociación Galgos de León por ayudarnos a encontrar a nuestros galgos y una invitación a conocer su labor de acogida y adopción.',
  '/galgos-de-leon',
);

export default function GalgosDeLeon() {
  return <main className={styles.page}>
    <p><Link href="/">Inicio</Link> / Galgos de León</p>
    <h1>Galgos de León</h1>
    <p className={styles.lead}>Nuestros galgos llegaron a nuestra familia gracias a las personas de Galgos de León.</p>
    <p>Queremos darles las gracias y que su labor tenga un lugar permanente en este archivo. La asociación trabaja en el rescate, la acogida y la adopción de galgos en León y alrededores.</p>
    <figure className={styles.tributePhoto}>
      <Image src="/images/galgos-miramonte.webp" width={1440} height={763}
        sizes="(max-width: 860px) 100vw, 800px"
        alt="Dos galgos saltan juntos sobre el césped en Miramonte." />
      <figcaption>Los galgos en Miramonte.</figcaption>
    </figure>
    <p><AssociationLink>Conocer la asociación Galgos de León</AssociationLink></p>
  </main>;
}
