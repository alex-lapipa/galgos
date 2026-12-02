import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('History of the Spanish Galgo', 'An evidence-led timeline of the Spanish Galgo, with links to archive sources.', '/en/timeline');
import {Suspense} from 'react';
import {TimelineExperience} from '@/components/TimelineExperience';
import {MobileTimeline} from '@/components/MobileTimeline';
import {SelectionDeepLinkBridge} from '@/components/SelectionDeepLinkBridge';
export default function EnglishTimeline(){return <><Suspense fallback={null}><SelectionDeepLinkBridge surface="timeline" locale="en"/><MobileTimeline locale="en"/></Suspense><TimelineExperience locale="en"/></>}
