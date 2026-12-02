import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { CorpusStatus, SourceRole } from './corpus-schema';

export type CorpusDoc = {
  path: string;
  slug: string;
  title: string;
  documentId?: string;
  status: CorpusStatus;
  sourceRole: SourceRole;
  body: string;
  frontmatter: Record<string, unknown>;
  policyWarnings: string[];
};

let corpus: Promise<CorpusDoc[]> | undefined;

export function listCorpus(): Promise<CorpusDoc[]> {
  corpus ??= readFile(path.join(process.cwd(), 'corpus/generated/corpus.json'), 'utf8')
    .then(raw => JSON.parse(raw) as CorpusDoc[]);
  return corpus;
}

export async function getCorpusDocument(slug: string) {
  return (await listCorpus()).find(doc => doc.slug === slug);
}

export function findCorpusDocumentByKey(documents: CorpusDoc[], key: string) {
  return documents.find(document => (document.documentId || document.path) === key);
}

export async function corpusPolicyWarnings() {
  return (await listCorpus()).flatMap(doc => doc.policyWarnings);
}
