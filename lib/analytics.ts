import { siteUrl } from './site';

export function analyticsId(value?: string) {
  return value && /^G-[A-Z0-9]+$/.test(value) ? value : undefined;
}

export function researchPagePath(path: string) {
  const url = new URL(siteUrl);
  url.pathname = path.split(/[?#]/, 1)[0];
  return url.href;
}
