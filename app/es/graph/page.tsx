import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Paisaje institucional', 'Explora las relaciones documentadas entre las instituciones del Galgo Español.', '/es/graph');
import {Suspense} from 'react';
import {InstitutionalExplorerLive} from '@/components/InstitutionalExplorerLive';
import {MobileInstitutionalExplorer} from '@/components/MobileInstitutionalExplorer';
import {SelectionDeepLinkBridge} from '@/components/SelectionDeepLinkBridge';
export default function InstitutionalGraphSpanish(){return <><Suspense fallback={null}><SelectionDeepLinkBridge surface="graph" locale="es"/><MobileInstitutionalExplorer locale="es"/></Suspense><div className="graph-desktop"><InstitutionalExplorerLive locale="es"/></div></>}
