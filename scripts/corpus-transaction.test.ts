import { describe, expect, it, vi } from 'vitest';
import { publishAtomically } from './corpus-transaction';

describe('corpus publication transaction', () => {
  it.each(['partial insert', 'index maintenance', 'interrupted checked write'])('rolls back after %s', async label => {
    const query = vi.fn(async () => {});
    const failure = new Error(label);
    await expect(publishAtomically(query, async () => { throw failure; })).rejects.toBe(failure);
    expect(query.mock.calls).toEqual([['BEGIN'], ['ROLLBACK']]);
  });

  it('can retry successfully after a failed transaction', async () => {
    const query = vi.fn(async () => {});
    await expect(publishAtomically(query, async () => { throw new Error('injected'); })).rejects.toThrow('injected');
    await publishAtomically(query, async () => {});
    expect(query.mock.calls).toEqual([['BEGIN'], ['ROLLBACK'], ['BEGIN'], ['COMMIT']]);
  });
});
