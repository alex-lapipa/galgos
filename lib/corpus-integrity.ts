import { createHash } from 'node:crypto';
import type { CorpusDoc } from './corpus';

export const PARSER_VERSION = 'rag-v3-corpus-lifecycle';
export const EMBEDDING_MODEL = 'openai/text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 1536;

const MAX_CHARS = 3200;
const OVERLAP = 350;

export function hash(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

export function documentHash(document: CorpusDoc) {
  return hash(JSON.stringify(document.frontmatter) + document.body);
}

export function corpusFingerprint(documents: CorpusDoc[]) {
  return hash(JSON.stringify({
    parser: PARSER_VERSION,
    embedding: EMBEDDING_MODEL,
    documents: documents.map(document => [document.documentId || document.path, document.path, documentHash(document)]),
  }));
}

export function splitCorpusDocument(markdown:string){
  const lines=markdown.split('\n'); let heading:string[]=[]; let buf:string[]=[]; let start=1; const out:{heading:string;lineStart:number;lineEnd:number;text:string}[]=[];
  const flush=(end:number)=>{const raw=buf.join('\n').trim();if(!raw){buf=[];return;}let cursor=0;while(cursor<raw.length){let stop=Math.min(raw.length,cursor+MAX_CHARS);if(stop<raw.length){const p=raw.lastIndexOf('\n\n',stop);if(p>cursor+1000)stop=p;}const text=raw.slice(cursor,stop).trim();if(text)out.push({heading:heading.join(' / '),lineStart:start,lineEnd:end,text});if(stop>=raw.length)break;cursor=Math.max(stop-OVERLAP,cursor+1);}buf=[];};
  lines.forEach((line,i)=>{const m=line.match(/^(#{1,6})\s+(.+)$/);if(m){flush(i);const level=m[1].length;heading=heading.slice(0,level-1);heading[level-1]=m[2].trim();start=i+1;buf=[line];}else{if(!buf.length)start=i+1;buf.push(line)}});flush(lines.length);return out;
}

