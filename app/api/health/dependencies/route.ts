import { createHash, timingSafeEqual } from 'node:crypto';
import { generateText } from 'ai';
import { retrieve } from '@/lib/rag';
import { researchResponse } from '@/lib/research-http';

export const runtime = 'nodejs';
export const maxDuration = 16;

function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

export async function GET(request: Request) {
  const secret = process.env.GALGOS_PROBE_SECRET;
  const authorization = request.headers.get('authorization');
  if (!secret || !authorization || !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  return researchResponse(request, 'dependency-probe', async signal => {
    const chunks = await retrieve('Fuero de Salamanca galgo', 2, signal);
    if (!chunks.length) throw new Error('Retrieval probe returned no evidence');
    const result = await generateText({
      model: process.env.RAG_GENERATION_MODEL || 'openai/gpt-5.6-sol',
      prompt: 'Return the single word querodias.',
      abortSignal: signal,
      maxOutputTokens: 64,
      maxRetries: 0,
    });
    if (!result.text.trim()) throw new Error('Generation probe returned no text');
    return Response.json({ status: 'healthy' }, { headers: { 'Cache-Control': 'no-store' } });
  });
}
