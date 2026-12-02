import Link from 'next/link';
import styles from '@/components/SiteShell.module.css';
import { pageMetadata, siteName } from '@/lib/site';

export const metadata = pageMetadata('Privacidad', `Información sobre la privacidad al consultar ${siteName}.`, '/privacidad');

export default function Privacy() {
  return <main className={styles.page}>
    <h1>Privacidad</h1>
    <p className={styles.lead}>Puedes consultar {siteName} sin crear una cuenta.</p>
    <h2>Responsable del tratamiento</h2>
    <p>Alex Lawton. Puedes escribir a <a href="mailto:Alex.Lawton@Miramonte.io">Alex.Lawton@Miramonte.io</a> o <a href="mailto:alex@rmtv.io">alex@rmtv.io</a> para consultas sobre privacidad y para ejercer tus derechos.</p>
    <h2>Qué datos usamos y para qué</h2>
    <p>Tratamos los datos técnicos necesarios para servir y proteger el archivo. Si envías una consulta, la procesamos para recuperar fuentes y, en «Pregunta», generar una respuesta. La consulta puede enviarse al servicio de IA que interviene en la búsqueda o la respuesta. Evita introducir datos personales o información confidencial.</p>
    <p>La base del tratamiento técnico y de seguridad es el interés legítimo en operar y proteger el archivo. Si eliges utilizar la búsqueda o «Pregunta», usamos el contenido para atender tu solicitud. Los servicios opcionales de analítica y vídeo se activan con tu consentimiento, que puedes retirar en cualquier momento.</p>
    <h2>Proveedores y conservación</h2>
    <p>Vercel aloja el sitio y presta acceso a servicios de IA. Neon almacena el archivo. Los servicios técnicos pueden tratar información fuera del Espacio Económico Europeo según la ubicación del servicio y sus condiciones contractuales. Conservamos los datos operativos durante el tiempo necesario para prestar el servicio, solucionar incidencias y cumplir las obligaciones aplicables.</p>
    <p>Si habilitas la analítica, Google Analytics puede tratar identificadores de navegador, datos técnicos y eventos de uso. Las métricas preparadas por el sitio excluyen el texto de las consultas y los parámetros de las direcciones. Las preguntas que compartas mediante un enlace pueden quedar visibles en la propia dirección.</p>
    <h2>Tus derechos</h2>
    <p>Puedes solicitar acceso, rectificación, supresión, limitación, oposición o portabilidad cuando proceda. Puedes retirar tu consentimiento desde «Preferencias de privacidad». También puedes presentar una reclamación ante la <a href="https://www.aepd.es/" rel="noreferrer">Agencia Española de Protección de Datos</a>.</p>
    <p>Consulta la <Link href="/cookies">información sobre cookies</Link> y utiliza «Preferencias de privacidad» al pie de cualquier página para cambiar tu elección.</p>
  </main>;
}
