import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usersService } from './users.service';
import { api } from '../lib/api';

vi.mock('../lib/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('usersService.listUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls /users with limit and cursor params', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        items: [],
        totalUsers: 0,
        nextCursor: null,
      },
    });

    await usersService.listUsers(25, 'cursor-1');

    expect(api.get).toHaveBeenCalledWith('/users', {
      params: {
        limit: 25,
        cursor: 'cursor-1',
      },
    });
  });
});

