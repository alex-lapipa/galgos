import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Institutional landscape', 'Explore the documented institutional relationships around the Spanish Galgo.', '/en/graph');
import {Suspense} from 'react';
import {InstitutionalExplorerLive} from '@/components/InstitutionalExplorerLive';
import {MobileInstitutionalExplorer} from '@/components/MobileInstitutionalExplorer';
import {SelectionDeepLinkBridge} from '@/components/SelectionDeepLinkBridge';
export default function InstitutionalGraphEnglish(){return <><Suspense fallback={null}><SelectionDeepLinkBridge surface="graph" locale="en"/><MobileInstitutionalExplorer locale="en"/></Suspense><div className="graph-desktop"><InstitutionalExplorerLive locale="en"/></div></>}
