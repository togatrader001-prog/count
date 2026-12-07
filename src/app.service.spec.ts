import { vi } from 'vitest';

const { insert, values, returning, select, where } = vi.hoisted(() => {
  const returning = vi.fn();
  const update = vi.fn(() => ({ returning }));
  const values = vi.fn(() => ({ onConflictDoUpdate: update }));
  const insert = vi.fn(() => ({ values }));
  const where = vi.fn();
  const from = vi.fn(() => ({ where }));
  const select = vi.fn(() => ({ from }));
  return { insert, values, returning, select, where };
});

vi.mock('./database.js', () => ({ db: { insert, select } }));

import { AppService } from './app.service.js';

describe('Count service', () => {
  it('reads an existing count without incrementing it', async () => {
    where.mockResolvedValueOnce([{ count: 7 }]);
    const result = await new AppService().getCount('test-user');
    expect(result).toEqual({ count: 7 });
    expect(select).toHaveBeenCalled();
  });

  it('returns zero when the user has no count row', async () => {
    where.mockResolvedValueOnce([]);
    const result = await new AppService().getCount('new-user');
    expect(result).toEqual({ count: 0 });
  });

  it('uses the supplied user ID and returns the stored count', async () => {
    returning.mockResolvedValueOnce([{ count: 7 }]);
    const result = await new AppService().increment('test-user');
    expect(values).toHaveBeenCalledWith({ userId: 'test-user', count: 1 });
    expect(result).toEqual({ count: 7 });
  });
});
