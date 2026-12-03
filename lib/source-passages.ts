import type { CorpusDoc } from './corpus';

export const MAX_SOURCE_PASSAGE_LINES = 300;

function isLine(value: number) {
  return Number.isSafeInteger(value) && value >= 1;
}

export function sourcePassage(body: string, start: number, end: number) {
  if (!isLine(start) || !isLine(end) || end < start || end - start + 1 > MAX_SOURCE_PASSAGE_LINES) return null;
  const lines = body.split(/\r?\n/);
  if (end > lines.length) return null;
  return lines.slice(start - 1, end).join('\n');
}

// Ingestion counts lines in the Markdown body after stripping frontmatter.
// A long section can produce multiple overlapping chunks with the same line range.
export function citationDestination(document: CorpusDoc | undefined, start: number, end: number, excerpt: string) {
  if (!document) return null;
  const path = `/archive/${encodeURIComponent(document.slug)}`;
  const section = sourcePassage(document.body, start, end);
  const text = excerpt.replaceAll('\r\n', '\n').trim();
  if (!section || !text) return { path };
  const offset = section.indexOf(text);
  if (offset === -1 || section.indexOf(text, offset + 1) !== -1) return { path };

  const first = start + section.slice(0, offset).split('\n').length - 1;
  const last = first + text.split('\n').length - 1;
  return { path, first, last };
}

export type CitationDestination = ReturnType<typeof citationDestination>;
