import { EMBEDDING_DIMENSIONS } from '../lib/corpus-integrity';

export async function prepareEmbeddings(
  texts: string[],
  embedBatch: (texts: string[]) => Promise<number[][]>,
) {
  const embeddings: number[][] = [];
  for (let offset = 0; offset < texts.length; offset += 40) {
    const batch = texts.slice(offset, offset + 40);
    const received = await embedBatch(batch);
    if (received.length !== batch.length || received.some(vector =>
      vector.length !== EMBEDDING_DIMENSIONS || vector.some(value => !Number.isFinite(value)))) {
      throw new Error('Embedding batch is incomplete');
    }
    embeddings.push(...received);
  }
  return embeddings;
}
