import { describe, expect, it, vi } from 'vitest';
import { EMBEDDING_DIMENSIONS } from '../lib/corpus-integrity';
import { prepareEmbeddings } from './prepare-embeddings';
import { publishAtomically } from './corpus-transaction';

describe('embedding preparation', () => {
  const vector = Array<number>(EMBEDDING_DIMENSIONS).fill(0.1);

  it('prepares all batches in original order', async () => {
    const provider = vi.fn(async (texts: string[]) => texts.map(() => vector));
    const texts = Array.from({ length: 41 }, (_, index) => String(index));
    expect(await prepareEmbeddings(texts, provider)).toHaveLength(41);
    expect(provider.mock.calls.map(([batch]) => batch)).toEqual([texts.slice(0, 40), texts.slice(40)]);
  });

  it('rejects invalid vectors before opening a publication transaction', async () => {
    const query = vi.fn(async () => {});
    await expect((async () => {
      await prepareEmbeddings(['one'], async () => [[NaN]]);
      await publishAtomically(query, async () => {});
    })()).rejects.toThrow('Embedding batch is incomplete');
    expect(query).not.toHaveBeenCalled();
  });

  it('rejects a second-batch provider error and can retry from the beginning', async () => {
    const provider = vi.fn(async (parts: string[]) => parts.map(() => vector));
    provider.mockImplementationOnce(async parts => parts.map(() => vector));
    provider.mockRejectedValueOnce(new Error('provider failure'));
    const texts = Array.from({ length: 41 }, (_, index) => String(index));
    await expect(prepareEmbeddings(texts, provider)).rejects.toThrow('provider failure');
    expect(await prepareEmbeddings(texts, provider)).toHaveLength(41);
  });
});
