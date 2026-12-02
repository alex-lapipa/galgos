import { siteUrl } from './site';

export function analyticsId(value?: string) {
  return value && /^G-[A-Z0-9]+$/.test(value) ? value : undefined;
}

export function tagManagerId(value?: string) {
  return value && /^GTM-[A-Z0-9]+$/.test(value) ? value : undefined;
}

export function tagManagerEvent(
  event: 'galgos_analytics_ready' | 'page_view' | 'ask_complete' | 'archive_open' | 'citation_open' | 'galgos_de_leon_exit',
  path: string,
  referrer: string,
  result?: 'ok' | 'error',
) {
  return {
    event,
    galgos_page_location: researchPagePath(path),
    galgos_page_referrer: referrer,
    galgos_result: result ?? null,
  };
}

export function researchPagePath(path: string) {
  const url = new URL(siteUrl);
  url.pathname = path.split(/[?#]/, 1)[0];
  return url.href;
}

export function externalReferrerOrigin(referrer: string) {
  if (!URL.canParse(referrer)) return '';
  const url = new URL(referrer);
  if ((url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password) return '';
  if (url.hostname === 'querodias.com' || url.hostname.endsWith('.querodias.com')) return '';
  return `${url.origin}/`;
}
