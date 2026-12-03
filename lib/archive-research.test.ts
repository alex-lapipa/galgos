import { describe, expect, it } from 'vitest';
import { archiveLink, archivePeriod, matchesArchivePeriod, normalizeArchiveText, scopedAskLink } from './archive-filters';
import { citationHref } from './citation-links';
import { findCorpusDocumentByKey, listCorpus } from './corpus';
import { splitCorpusDocument } from './corpus-integrity';
import { citationDestination, sourcePassage } from './source-passages';

describe('archive filters and links', () => {
  it('normalizes accented terms and surrounding whitespace', () => {
    expect(normalizeArchiveText('  Fuero Español  ')).toBe('fuero espanol');
  });

  it('uses overlapping dates and keeps undated readings separate', () => {
    expect(matchesArchivePeriod('1700', '1900', 'modern')).toBe(true);
    expect(matchesArchivePeriod('1700', '1900', 'recent')).toBe(true);
    expect(matchesArchivePeriod('1700', '1900', 'medieval')).toBe(false);
    expect(matchesArchivePeriod('', 'Unknown', 'ancient')).toBe(false);
    expect(matchesArchivePeriod('', 'Unknown', 'undated')).toBe(true);
    expect(matchesArchivePeriod(undefined, '-350', 'ancient')).toBe(true);
  });

  it('round-trips catalogue filters and scopes legacy records by their exact repository key', () => {
    const url = new URL(archiveLink('/archive', 'en', 'Fuero español', 'recent'), 'https://example.test');
    expect(url.searchParams.get('q')).toBe('Fuero español');
    expect(archivePeriod(url.searchParams.get('period') ?? undefined)).toBe('recent');
    expect(scopedAskLink('zip:record.md', 'es')).toBe('/ask?lang=es&document=zip%3Arecord.md');
  });
});

describe('citation passages', () => {
  it('resolves verified body lines from the real ingestion parser', async () => {
    const documents = await listCorpus();
    const record = documents.find(doc => doc.slug === 'fuero-de-salamanca-galgo-provision')!;
    expect(findCorpusDocumentByKey(documents, record.documentId ?? record.path)).toBe(record);
    const chunks = splitCorpusDocument(record.body);
    for (const chunk of chunks) {
      const destination = citationDestination(record, chunk.lineStart, chunk.lineEnd, chunk.text);
      expect(destination?.first).toBeDefined();
      const passage = sourcePassage(record.body, destination!.first!, destination!.last!);
      expect(passage).toContain(chunk.text);
      expect(citationHref(destination, 'en')).toMatch(/\?lang=en&from=\d+&to=\d+#passage$/);
    }
  });

  it('keeps stale source offsets on the complete record and rejects invalid range parameters', async () => {
    const record = (await listCorpus()).find(doc => doc.status === 'methodology')!;
    expect(citationDestination(record, 1, 5, 'Text absent from this version')).toEqual({ path: `/archive/${record.slug}` });
    expect(sourcePassage(record.body, 0, 10)).toBeNull();
    expect(sourcePassage(record.body, 10, 4)).toBeNull();
    expect(sourcePassage(record.body, 1, 5000)).toBeNull();
  });
});
