import { siteUrl } from './site';

export function analyticsId(value?: string) {
  return value && /^G-[A-Z0-9]+$/.test(value) ? value : undefined;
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
