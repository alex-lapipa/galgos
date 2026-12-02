import Link from 'next/link';
import styles from '@/components/SiteShell.module.css';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Privacidad', 'Información sobre la privacidad al consultar el archivo GALGOS.', '/privacidad');

export default function Privacy() {
  return <main className={styles.page}>
    <h1>Privacidad</h1>
    <p className={styles.lead}>Puedes consultar el archivo sin crear una cuenta.</p>
    <h2>Preguntas y navegación</h2>
    <p>Al enviar una pregunta, el servicio la procesa para buscar fuentes y preparar una respuesta. La consulta puede enviarse al proveedor de IA utilizado por el archivo. Evita incluir datos personales o información confidencial.</p>
    <p>Las preguntas que compartas mediante un enlace pueden quedar visibles en la propia dirección. Las métricas preparadas por el sitio excluyen el texto de las consultas.</p>
    <h2>Servicios opcionales</h2>
    <p>Consulta la <Link href="/cookies">información sobre cookies</Link> y utiliza «Preferencias de privacidad» al pie de cualquier página para cambiar tu elección.</p>
  </main>;
}
