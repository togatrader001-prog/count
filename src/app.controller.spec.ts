import { ForbiddenException } from '@nestjs/common';
import type { Request } from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock('./auth.js', () => ({ auth: { api: { getSession } } }));
import { AppController } from './app.controller.js';
import type { AppService } from './app.service.js';

describe('count increment origin', () => {
  const originalEnvironment = { ...process.env };
  const increment = vi.fn().mockResolvedValue({ count: 1 });
  const controller = new AppController({ increment } as unknown as AppService);

  beforeEach(() => {
    process.env.NODE_ENV = 'production';
    process.env.BETTER_AUTH_URL = 'https://count.example.test';
    getSession.mockResolvedValue({ user: { id: 'user-1' } });
    increment.mockClear();
  });
  afterEach(() => { process.env = { ...originalEnvironment }; });

  it('accepts the configured origin for the signed-in user', async () => {
    const request = { headers: { origin: 'https://count.example.test' } } as Request;
    await expect(controller.increment(request)).resolves.toEqual({ count: 1 });
    expect(increment).toHaveBeenCalledWith('user-1');
  });

  it('rejects a different origin without changing the count', async () => {
    const request = { headers: { origin: 'https://other.example.test' } } as Request;
    await expect(controller.increment(request)).rejects.toBeInstanceOf(ForbiddenException);
    expect(increment).not.toHaveBeenCalled();
  });

  it('rejects a missing origin without changing the count', async () => {
    const request = { headers: {} } as Request;
    await expect(controller.increment(request)).rejects.toBeInstanceOf(ForbiddenException);
    expect(increment).not.toHaveBeenCalled();
  });
});
