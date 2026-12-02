import { NextResponse } from 'next/server';
import { researchPost, timelineInput } from '@/lib/research-http';
import { graphContext, retrieve } from '@/lib/rag';
import { listCorpus } from '@/lib/corpus';
import { citationDestination } from '@/lib/source-passages';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  return researchPost(request, 'timeline-context', timelineInput, async ({ title, summary, source }, signal) => {
    const query = [title, summary, source].filter(Boolean).join('\n');
    const [chunks, corpus] = await Promise.all([retrieve(query, 7, signal), listCorpus()]);
    const byPath = new Map(corpus.map(doc => [doc.path, doc]));
    const labels = [...new Set(chunks.map(chunk => chunk.title).filter(Boolean))];
    const edges = await graphContext(labels, 28, signal);

    return NextResponse.json({
      query: title,
      documents: chunks.map(chunk => ({
        chunkId: chunk.chunk_id,
        documentId: chunk.document_id,
        title: chunk.title,
        repositoryPath: chunk.repository_path,
        heading: chunk.heading_path,
        lineStart: chunk.line_start,
        lineEnd: chunk.line_end,
        excerpt: chunk.chunk_text,
        score: chunk.score,
        destination: citationDestination(byPath.get(chunk.repository_path), chunk.line_start, chunk.line_end, chunk.chunk_text),
      })),
      edges,
    });
  });
}
