type Query = (text: string) => Promise<unknown>;
export const CORPUS_LOCK = 'galgos-corpus-publication';

export async function publishAtomically(query: Query, mutate: () => Promise<void>) {
  await query('BEGIN');
  try {
    await mutate();
    await query('COMMIT');
  } catch (error) {
    await query('ROLLBACK').catch(() => undefined);
    throw error;
  }
}
