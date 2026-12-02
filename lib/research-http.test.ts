import { describe, expect, it, vi } from 'vitest';
import { askInput, institutionalInput, researchPost, searchInput, timelineInput } from './research-http';

describe('research request bounds', () => {
  const schemas = [askInput, institutionalInput, searchInput, timelineInput];

  it.each(schemas)('rejects malformed JSON before calling the backend', async schema => {
    const backend = vi.fn();
    const response = await researchPost(new Request('https://example.test', { method: 'POST', body: '{' }), 'test', schema, backend);
    expect(response.status).toBe(400);
    expect(backend).not.toHaveBeenCalled();
  });

  it('limits the actual body before parsing, even without content-length', async () => {
    const backend = vi.fn();
    const body = JSON.stringify({ query: 'á'.repeat(9000) });
    const response = await researchPost(new Request('https://example.test', { method: 'POST', body }), 'test', searchInput, backend);
    expect(response.status).toBe(413);
    expect(backend).not.toHaveBeenCalled();
  });

  it('passes validated data and a cancellation signal to the backend', async () => {
    const backend = vi.fn(async () => Response.json({ ok: true }));
    const response = await researchPost(
      new Request('https://example.test', { method: 'POST', body: JSON.stringify({ query: '  Galgo  ', limit: 6 }) }),
      'test', searchInput, backend,
    );
    expect(response.ok).toBe(true);
    expect(backend).toHaveBeenCalledWith({ query: 'Galgo', limit: 6 }, expect.any(AbortSignal));
  });

  it('rejects an oversized retrieval request and non-string context', () => {
    expect(searchInput.safeParse({ query: 'Galgo', limit: 31 }).success).toBe(false);
    expect(timelineInput.safeParse({ title: 'Galgo', summary: ['invalid'] }).success).toBe(false);
  });
});
