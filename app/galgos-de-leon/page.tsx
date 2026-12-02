import Image from 'next/image';
import Link from 'next/link';
import { AssociationLink } from '@/components/SitePrivacy';
import { pageMetadata } from '@/lib/site';
import styles from './Tribute.module.css';

const association = 'https://galgosdeleon.es';
const supportUrl = `${association}/colabora-con-nosotros/`;
const contactUrl = `${association}/contacto/`;
const whatsappUrl = 'https://wa.me/34686369225';

const photo = '/images/galgos-miramonte.webp';
const photoAlt = 'Tinka y Gypsy en pleno salto sobre el césped en Miramonte.';
const tributeMetadata = pageMetadata(
  'Galgos de León · Tinka, Gypsy y cómo ayudar',
  'Galgos de León rescató a Tinka y Gypsy. Conoce su historia y cómo apoyar a la asociación con donaciones, acogida o adopción.',
  '/galgos-de-leon',
);

export const metadata = {
  ...tributeMetadata,
  openGraph: {
    ...tributeMetadata.openGraph,
    images: [{ url: photo, width: 1440, height: 763, alt: photoAlt }],
  },
  twitter: { card: 'summary_large_image' as const, images: [{ url: photo, alt: photoAlt }] },
};

export default function GalgosDeLeon() {
  return (
    <main className={styles.tribute}>
      <nav className={styles.breadcrumb} aria-label="Ruta de navegación">
        <Link href="/">Inicio</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Galgos de León</span>
      </nav>

      <div className={styles.hero}>
        <div>
          <h1>Galgos de León</h1>
          <p className={styles.lead}>
            Galgos de León rescató a Tinka y Gypsy, nuestros galgos. Gracias a su labor, hoy viven con nosotros y son la alegría de cada día.
          </p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#como-ayudar">Cómo ayudar</a>
            <a href="#contacto">Contacto</a>
          </div>
        </div>
        <figure className={styles.heroPhoto}>
          <Image
            src={photo}
            width={1440}
            height={763}
            sizes="(max-width: 899px) calc(100vw - 32px), (max-width: 1248px) 57vw, 680px"
            alt={photoAlt}
            preload
          />
          <figcaption>Tinka y Gypsy en Miramonte.</figcaption>
        </figure>
      </div>

      <section className={styles.story} aria-labelledby="nuestra-historia">
        <h2 id="nuestra-historia">La historia de Tinka y Gypsy</h2>
        <div>
          <p>
            Gracias a todo el equipo de Galgos de León por salvar a Tinka y Gypsy y hacer posible que encontraran un hogar con nosotros.
            Les dedicamos esta página para que más personas conozcan su trabajo y puedan ayudar a otros galgos.
          </p>
          <p>
            La asociación trabaja en León y alrededores, donde rescata y rehabilita galgos y busca familias de acogida y adopción.
          </p>
          <AssociationLink>Conoce la asociación</AssociationLink>
        </div>
      </section>

      <section aria-labelledby="como-ayudar">
        <h2 id="como-ayudar">Cómo ayudar</h2>
        <div className={styles.options}>
          <div className={styles.card}>
            <h3>Donar por transferencia</h3>
            <p>Cuenta publicada por Galgos de León en La Caixa.</p>
            <p className={styles.iban} dir="ltr">ES66 2100 1262 8402 0030 2842</p>
            <p>Comprueba el IBAN en el enlace oficial antes de hacer la transferencia.</p>
            <a href={supportUrl} rel="noreferrer">Ver los datos oficiales de donación</a>
          </div>
          <div className={styles.card}>
            <h3>Colaborar cada mes</h3>
            <p>El grupo de Galgos de León en Teaming permite aportar 1 € al mes. También puedes hacerte socio.</p>
            <a href="https://www.teaming.net/galgosdeleon" rel="noreferrer">Unirme al grupo en Teaming</a>
            <a href={supportUrl} rel="noreferrer">Cómo hacerme socio</a>
          </div>
          <div className={styles.card}>
            <h3>Acoger o adoptar</h3>
            <p>Si puedes ofrecer un hogar temporal o definitivo, habla con el equipo para conocer el proceso.</p>
            <a href={`${association}/en-adopcion/`} rel="noreferrer">Ver galgos en adopción</a>
            <a href={`${association}/adopta/`} rel="noreferrer">Cómo adoptar</a>
            <a href={whatsappUrl} rel="noreferrer">Consultar sobre acogida por WhatsApp</a>
          </div>
          <div className={styles.card}>
            <h3>Donar material</h3>
            <p>Pregunta qué necesitan en este momento antes de llevar mantas, empapadores u otro material.</p>
            <a href={contactUrl} rel="noreferrer">Consultar con Galgos de León</a>
          </div>
        </div>
      </section>

      <section className={styles.contactSection} aria-labelledby="contacto">
        <h2 id="contacto">Contacto y redes de Galgos de León</h2>
        <ul className={styles.contact}>
          <li><a href={whatsappUrl} rel="noreferrer">+34 686 369 225 · Solo WhatsApp</a></li>
          <li><a href="mailto:galgosdeleon@gmail.com">galgosdeleon@gmail.com</a></li>
          <li><a href="https://www.facebook.com/galgosleon" rel="noreferrer">Facebook</a></li>
          <li><a href="https://www.instagram.com/galgosdeleon/" rel="noreferrer">Instagram</a></li>
          <li><a href={contactUrl} rel="noreferrer">Página oficial de contacto</a></li>
        </ul>
      </section>
    </main>
  );
}
