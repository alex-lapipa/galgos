import { z } from 'zod';

const bodyLimit = 16 * 1024;
const invalid = { error: 'Invalid research request.' };
const unavailable = { error: 'Research service temporarily unavailable.' };

export const askInput = z.object({
  question: z.string().trim().min(3).max(1600),
  locale: z.enum(['en', 'es']).default('en'),
  document: z.string().min(1).max(260).optional(),
});
export const searchInput = z.object({
  query: z.string().trim().min(3).max(1200),
  limit: z.number().int().min(1).max(30).optional(),
});
export const institutionalInput = z.object({ query: z.string().trim().min(1).max(1200) });
export const timelineInput = z.object({
  title: z.string().trim().min(1).max(300),
  summary: z.string().trim().max(3200).optional(),
  source: z.string().trim().max(1200).optional(),
});

class BodyTooLarge extends Error {}

async function parseBody(request: Request, signal: AbortSignal) {
  const size = request.headers.get('content-length');
  if (size !== null && Number(size) > bodyLimit) throw new BodyTooLarge();
  if (!request.body) throw new SyntaxError();
  const reader = request.body.getReader();
  const cancel = () => { void reader.cancel().catch(() => undefined); };
  signal.addEventListener('abort', cancel, { once: true });
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > bodyLimit) throw new BodyTooLarge();
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    signal.removeEventListener('abort', cancel);
    cancel();
    reader.releaseLock();
  }
}

const inFlight = new Map<string, number>();
const maxConcurrent: Record<string, number> = {
  ask: 8,
  'dependency-probe': 1,
  search: 16,
  'institutional-context': 12,
  'timeline-context': 12,
  'institutional-graph': 12,
};

export async function researchResponse(
  request: Request,
  route: string,
  work: (signal: AbortSignal) => Promise<Response>,
) {
  const count = inFlight.get(route) ?? 0;
  if (count >= (maxConcurrent[route] ?? 8)) {
    console.info(JSON.stringify({ event: 'research_request_limited', route, status: 429 }));
    return Response.json({ error: 'Research service is busy.' }, { status: 429, headers: { 'Retry-After': '3' } });
  }
  inFlight.set(route, count + 1);
  const started = Date.now();
  const deadline = AbortSignal.timeout(route === 'ask' ? 45_000 : 12_000);
  const signal = AbortSignal.any([request.signal, deadline]);
  try {
    signal.throwIfAborted();
    const response = await work(signal);
    if (response.status < 400) {
      console.info(JSON.stringify({ event: 'research_request_complete', route, status: response.status, durationMs: Date.now() - started }));
    }
    return response;
  } catch {
    const status = deadline.aborted ? 504 : 503;
    console.error(JSON.stringify({
      event: 'research_request_failed', route, status, durationMs: Date.now() - started,
      category: deadline.aborted ? 'deadline' : request.signal.aborted ? 'cancelled' : 'dependency',
    }));
    return Response.json(unavailable, { status });
  } finally {
    const active = (inFlight.get(route) ?? 1) - 1;
    if (active) inFlight.set(route, active);
    else inFlight.delete(route);
  }
}

export function researchPost<Schema extends z.ZodType>(
  request: Request,
  route: string,
  schema: Schema,
  work: (data: z.output<Schema>, signal: AbortSignal) => Promise<Response>,
) {
  return researchResponse(request, route, async signal => {
    let payload: unknown;
    try {
      payload = await parseBody(request, signal);
    } catch (error) {
      signal.throwIfAborted();
      if (error instanceof BodyTooLarge) {
        return Response.json({ error: 'Research request is too large.' }, { status: 413 });
      }
      return Response.json(invalid, { status: 400 });
    }
    const input = schema.safeParse(payload);
    if (!input.success) return Response.json(invalid, { status: 400 });
    signal.throwIfAborted();
    return work(input.data, signal);
  });
}
