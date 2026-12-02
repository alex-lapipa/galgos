const productionEndpoint = 'ep-blue-fog-b2afma4h';

export function approvedPreviewUrl(connection: string | undefined, expected: string | undefined, pooled: boolean) {
  if (!connection || !expected || !/^ep-[a-z0-9-]+$/.test(expected) || expected === productionEndpoint) {
    throw new Error('An approved preview endpoint and a separate connection are required.');
  }

  let url: URL;
  try {
    url = new URL(connection);
  } catch {
    throw new Error('Invalid GALGOS preview connection URL.');
  }

  const host = url.hostname.split('.')[0];
  const endpoint = pooled ? host.replace(/-pooler$/, '') : host;
  const sslMode = url.searchParams.get('sslmode');
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname.endsWith('.neon.tech') ||
      endpoint !== expected || !['require', 'verify-full'].includes(sslMode ?? '') ||
      url.searchParams.has('host') || url.searchParams.has('hostaddr') ||
      url.searchParams.has('service') || url.searchParams.has('options')) {
    throw new Error('The preview connection does not match the approved TLS Neon endpoint.');
  }
  return connection;
}
