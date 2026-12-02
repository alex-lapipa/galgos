import {NextResponse} from 'next/server';
import { institutionalInput, researchPost } from '@/lib/research-http';
import {retrieve} from '@/lib/rag';

export const runtime='nodejs';

export async function POST(request:Request){
 return researchPost(request, 'institutional-context', institutionalInput, async ({ query }, signal) => {
  const chunks=await retrieve(query,6,signal);
  return NextResponse.json({documents:chunks.map(chunk=>({
   chunkId:chunk.chunk_id,documentId:chunk.document_id,title:chunk.title,repositoryPath:chunk.repository_path,
   heading:chunk.heading_path,lineStart:chunk.line_start,lineEnd:chunk.line_end,excerpt:chunk.chunk_text,score:chunk.score,
  }))});
 });
}
