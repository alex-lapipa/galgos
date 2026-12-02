import { expect, it } from 'vitest';
import { archiveDocumentPath, localizedSearchPages, pageMetadata, sourceModificationDate } from './site';

it('provides the same absolute alternate pair for both versions of each translated route', () => {
  for (const route of ['timeline', 'graph']) {
    const pair = { es: `https://www.querodias.com/es/${route}`, en: `https://www.querodias.com/en/${route}` };
    for (const locale of ['es', 'en']) {
      const path = `/${locale}/${route}`;
      expect(localizedSearchPages(path)).toEqual(pair);
      expect(pageMetadata('Title', 'Description', path).alternates?.languages).toEqual(pair);
    }
  }
  expect(localizedSearchPages('/archive')).toBeUndefined();
});

it('uses only valid source dates and encodes the complete archive slug', () => {
  expect(sourceModificationDate('2024-02-29')).toBe('2024-02-29');
  for (const input of ['2025-02-29', '2026-04-31', '2026-01-01T00:00:00Z', '2026', undefined, 2026]) {
    expect(sourceModificationDate(input)).toBeUndefined();
  }
  expect(archiveDocumentPath('león/galgo')).toBe('/archive/le%C3%B3n%2Fgalgo');
});
