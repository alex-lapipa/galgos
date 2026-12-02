import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('History of the Spanish Galgo', 'An evidence-led timeline of the Spanish Galgo, with links to archive sources.', '/en/timeline');
import { connection } from 'next/server';
import { TimelineViews } from '@/components/TimelineViews';

export default async function Timeline() {
  await connection();
  return <TimelineViews locale="en" />;
}
