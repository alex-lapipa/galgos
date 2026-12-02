import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Historia del Galgo Español', 'Cronología ilustrada con referencias históricas y fuentes del Galgo Español.', '/es/timeline');
import {Suspense} from 'react';
import {TimelineExperience} from '@/components/TimelineExperience';
import {MobileTimeline} from '@/components/MobileTimeline';
import {SelectionDeepLinkBridge} from '@/components/SelectionDeepLinkBridge';
export default function SpanishTimeline(){return <><Suspense fallback={null}><SelectionDeepLinkBridge surface="timeline" locale="es"/><MobileTimeline locale="es"/></Suspense><TimelineExperience locale="es"/></>}
