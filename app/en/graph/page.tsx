import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Institutional landscape', 'Explore the documented institutional relationships around the Spanish Galgo.', '/en/graph');
import { InstitutionalGraphExperience } from '@/components/InstitutionalGraphExperience';

type Props = { searchParams: Promise<{ node?: string | string[]; edge?: string | string[] }> };

export default async function InstitutionalGraph({ searchParams }: Props) {
  const { node, edge } = await searchParams;
  return <InstitutionalGraphExperience
    locale="en"
    nodeId={typeof node === 'string' ? node : undefined}
    edgeId={typeof edge === 'string' ? edge : undefined}
  />;
}
