import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import AdmZip from 'adm-zip';
import { resolveCorpusPolicy } from '../lib/corpus-schema';
import { corpusMetadata } from '../lib/corpus-metadata';
import type { CorpusDoc } from '../lib/corpus';

function parse(file:string,raw:string):CorpusDoc{
 const parsed=matter(raw);const native=parsed.data as Record<string,unknown>;const sidecar=corpusMetadata[file]??{};const data={...sidecar,...native};const policy=resolveCorpusPolicy(file,data);
 return {path:file,slug:String(data.slug||file.replace(/\.md$/,'')),title:String(data.title||parsed.content.match(/^#\s+(.+)$/m)?.[1]||file),documentId:data.document_id?String(data.document_id):undefined,status:policy.status,sourceRole:policy.sourceRole,body:parsed.content,frontmatter:{...data,source_role:data.source_role??policy.sourceRole,corpus_status:data.corpus_status??policy.status},policyWarnings:policy.warnings};
}

async function main() {
  const sources = (await readFile('corpus/sources.txt', 'utf8')).trim().split(/\r?\n/);
  const documents: CorpusDoc[] = [];
  const archive = new AdmZip('galgos research.zip');
  for (const source of sources) {
    if (!/^(?:zip:)?[\w.-]+\.md$/.test(source)) throw new Error(`Invalid corpus source: ${source}`);
    const entry = source.startsWith('zip:') ? archive.getEntry(source.slice(4)) : null;
    if (source.startsWith('zip:') && !entry) throw new Error(`Missing corpus archive entry: ${source}`);
    const raw = entry ? entry.getData().toString('utf8') : await readFile(source, 'utf8');
    documents.push(parse(source, raw));
  }

  const keys = new Set(documents.map(doc => doc.documentId || doc.path));
  if (keys.size !== documents.length) throw new Error('Duplicate document identity in corpus sources.');
  const directory = 'corpus/generated';
  await mkdir(directory, { recursive: true });
  const temporary = path.join(directory, `corpus-${process.pid}.json`);
  await writeFile(temporary, JSON.stringify(documents.sort((a, b) => a.path.localeCompare(b.path))));
  await rename(temporary, path.join(directory, 'corpus.json'));
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Corpus preparation failed');
  process.exitCode = 1;
});
