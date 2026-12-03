import {NextResponse} from 'next/server';
import { researchPost, searchInput } from '@/lib/research-http';
import {retrieve} from '@/lib/rag';
import {listCorpus} from '@/lib/corpus';
import { citationDestination } from '@/lib/source-passages';

function meta(value:unknown){if(value===undefined||value===null||value==='')return null;return Array.isArray(value)?value.map(String).join(', '):String(value)}

export async function POST(req:Request){
 return researchPost(req, 'search', searchInput, async ({ query, limit }, signal) => {
  const [results,corpus]=await Promise.all([retrieve(query,limit??12,signal),listCorpus()]);
  const byPath=new Map(corpus.map(doc=>[doc.path,doc]));
  return NextResponse.json({query,results:results.map(result=>{const doc=byPath.get(result.repository_path);const fm=doc?.frontmatter??{};return {...result,destination:citationDestination(doc,result.line_start,result.line_end,result.chunk_text),corpusStatus:doc?.status??'unverified',sourceRole:doc?.sourceRole??'unverified',evidenceLevel:meta(fm.evidence_level)??'unverified',reviewStatus:meta(fm.review_status)}})});
 });
}
