import {NextResponse} from 'next/server';
import { institutionalInput, researchPost } from '@/lib/research-http';
import {retrieve} from '@/lib/rag';
import { listCorpus } from '@/lib/corpus';
import { citationDestination } from '@/lib/source-passages';

export const runtime='nodejs';

export async function POST(request:Request){
 return researchPost(request, 'institutional-context', institutionalInput, async ({ query }, signal) => {
  const [chunks, corpus] = await Promise.all([retrieve(query, 6, signal), listCorpus()]);
  const byPath = new Map(corpus.map(doc => [doc.path, doc]));
  return NextResponse.json({documents:chunks.map(chunk=>({
   chunkId:chunk.chunk_id,documentId:chunk.document_id,title:chunk.title,repositoryPath:chunk.repository_path,
   heading:chunk.heading_path,lineStart:chunk.line_start,lineEnd:chunk.line_end,excerpt:chunk.chunk_text,score:chunk.score,
   destination: citationDestination(byPath.get(chunk.repository_path), chunk.line_start, chunk.line_end, chunk.chunk_text),
  }))});
 });
}
