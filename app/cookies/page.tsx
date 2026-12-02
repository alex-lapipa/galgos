import styles from '@/components/SiteShell.module.css';
import { pageMetadata, siteName } from '@/lib/site';

export const metadata = pageMetadata('Cookies y preferencias', `Opciones para gestionar la analítica y el contenido externo de ${siteName}.`, '/cookies');

export default function Cookies() {
  return <main className={styles.page}>
    <h1>Cookies y preferencias</h1>
    <p>El navegador guarda tu elección de privacidad para aplicarla en las siguientes visitas. Puedes cambiarla en «Preferencias de privacidad», al pie de cada página.</p>
    <h2>Analítica opcional</h2>
    <p>Si la medición está habilitada y la aceptas, usamos Google Analytics para contar visitas e interacciones. Puedes rechazar la medición y seguir consultando el archivo.</p>
    <h2>Vídeos externos</h2>
    <p>Los reproductores de YouTube solo se cargan si eliges permitir contenido externo. Siempre puedes abrir el vídeo directamente en la página del proveedor.</p>
  </main>;
}
