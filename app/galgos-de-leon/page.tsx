import Image from 'next/image';
import Link from 'next/link';
import { AssociationLink } from '@/components/SitePrivacy';
import shell from '@/components/SiteShell.module.css';
import { pageMetadata } from '@/lib/site';
import styles from './Tribute.module.css';

const association = 'https://galgosdeleon.es';
const supportUrl = `${association}/colabora-con-nosotros/`;
const contactUrl = `${association}/contacto/`;
const whatsappUrl = 'https://wa.me/34686369225';

export const metadata = pageMetadata(
  'Galgos de León · Tinka y Gypsy y cómo ayudar',
  'Galgos de León rescató a Tinka y Gypsy. Conoce su historia y cómo apoyar a la asociación con donaciones, acogida o adopción.',
  '/galgos-de-leon',
);

export default function GalgosDeLeon() {
  return (
    <main className={`${shell.page} ${styles.tribute}`}>
      <p><Link href="/">Inicio</Link> / Galgos de León</p>
      <h1>Galgos de León</h1>
      <p className={shell.lead}>
        Galgos de León rescató a Tinka y Gypsy, nuestros galgos. Gracias a su labor, hoy viven con nosotros y son la alegría de cada día.
      </p>
      <div className={styles.actions}>
        <a className={styles.primary} href="#como-ayudar">Cómo ayudar</a>
        <a href="#contacto">Contactar con la asociación</a>
      </div>

      <figure className={shell.tributePhoto}>
        <Image
          src="/images/galgos-miramonte.webp"
          width={1440}
          height={763}
          sizes="(max-width: 860px) 100vw, 800px"
          alt="Tinka y Gypsy en pleno salto sobre el césped en Miramonte."
        />
        <figcaption>Tinka y Gypsy en Miramonte.</figcaption>
      </figure>

      <section aria-labelledby="nuestra-historia">
        <h2 id="nuestra-historia">La historia de Tinka y Gypsy</h2>
        <p>
          Gracias a todo el equipo de Galgos de León por salvar a Tinka y Gypsy y hacer posible que encontraran un hogar con nosotros.
          Les dedicamos esta página para que más personas conozcan su trabajo y puedan ayudar a otros galgos.
        </p>
        <p>
          La asociación trabaja en León y alrededores, donde rescata y rehabilita galgos y busca familias de acogida y adopción.
          <span> <AssociationLink>Conoce su labor en la web oficial</AssociationLink>.</span>
        </p>
      </section>

      <section aria-labelledby="como-ayudar">
        <h2 id="como-ayudar">Cómo ayudar</h2>
        <div className={styles.options}>
          <div className={styles.card}>
            <h3>Donar por transferencia</h3>
            <p>Cuenta publicada por Galgos de León en La Caixa</p>
            <p className={styles.iban} dir="ltr">ES66 2100 1262 8402 0030 2842</p>
            <p>Confirma el IBAN y el titular en la web de la asociación antes de enviar el donativo.</p>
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

      <section aria-labelledby="contacto">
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
