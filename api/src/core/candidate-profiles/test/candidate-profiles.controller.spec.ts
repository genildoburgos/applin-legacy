import { CandidateProfilesController } from '../candidate-profiles.controller';
import { CandidateProfilesService } from '../candidate-profiles.service';

describe('CandidateProfilesController', () => {
  const candidateProfilesServiceMock = {
    getByUserId: jest.fn(),
    upsertByUserId: jest.fn(),
  };

  const controller = new CandidateProfilesController(
    candidateProfilesServiceMock as unknown as CandidateProfilesService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null when authenticated user has no profile', async () => {
    candidateProfilesServiceMock.getByUserId.mockResolvedValue(null);

    const result = await controller.getOwnProfile({
      user: { id: 'user-1' },
    } as never);

    expect(result).toBeNull();
    expect(candidateProfilesServiceMock.getByUserId).toHaveBeenCalledWith('user-1');
  });

  it('returns profile payload for authenticated user', async () => {
    candidateProfilesServiceMock.getByUserId.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
      masterData: { summary: 'x' },
      createdAt: 1,
      updatedAt: 2,
    });

    const result = await controller.getOwnProfile({
      user: { id: 'user-1' },
    } as never);

    expect(result).toEqual({
      id: 'candidate-1',
      userId: 'user-1',
      masterData: { summary: 'x' },
      createdAt: 1,
      updatedAt: 2,
    });
  });

  it('patches authenticated profile data', async () => {
    candidateProfilesServiceMock.upsertByUserId.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
      name: 'John',
      createdAt: 1,
      updatedAt: 3,
    });

    const dto = { name: 'John' };
    const result = await controller.patchOwnProfile(
      { user: { id: 'user-1' } } as never,
      dto,
    );

    expect(candidateProfilesServiceMock.upsertByUserId).toHaveBeenCalledWith(
      'user-1',
      dto,
    );
    expect(result).toEqual(
      expect.objectContaining({
        id: 'candidate-1',
        userId: 'user-1',
      }),
    );
  });
});
