import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Historia del Galgo Español', 'Cronología ilustrada con referencias históricas y fuentes del Galgo Español.', '/es/timeline');
import { connection } from 'next/server';
import { TimelineViews } from '@/components/TimelineViews';

export default async function Timeline() {
  await connection();
  return <TimelineViews locale="es" />;
}
