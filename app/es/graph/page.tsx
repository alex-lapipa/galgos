import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Paisaje institucional', 'Explora las relaciones documentadas entre las instituciones del Galgo Español.', '/es/graph');
import { InstitutionalGraphExperience } from '@/components/InstitutionalGraphExperience';

type Props = { searchParams: Promise<{ node?: string | string[]; edge?: string | string[] }> };

export default async function InstitutionalGraph({ searchParams }: Props) {
  const { node, edge } = await searchParams;
  return <InstitutionalGraphExperience
    locale="es"
    nodeId={typeof node === 'string' ? node : undefined}
    edgeId={typeof edge === 'string' ? edge : undefined}
  />;
}
