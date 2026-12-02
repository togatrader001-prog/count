import { vi } from 'vitest';

const { insert, values, returning } = vi.hoisted(() => {
  const returning = vi.fn();
  const update = vi.fn(() => ({ returning }));
  const values = vi.fn(() => ({ onConflictDoUpdate: update }));
  const insert = vi.fn(() => ({ values }));
  return { insert, values, returning };
});

vi.mock('./database.js', () => ({ db: { insert } }));

import { AppService } from './app.service.js';

describe('Count service', () => {
  it('uses the supplied user ID and returns the stored count', async () => {
    returning.mockResolvedValueOnce([{ count: 7 }]);
    const result = await new AppService().increment('test-user');
    expect(values).toHaveBeenCalledWith({ userId: 'test-user', count: 1 });
    expect(result).toEqual({ count: 7 });
  });
});
