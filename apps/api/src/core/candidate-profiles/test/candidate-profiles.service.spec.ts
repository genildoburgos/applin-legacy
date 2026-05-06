import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CandidateProfilesService } from '../candidate-profiles.service';

interface CandidateProfileRecord {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

describe('CandidateProfilesService', () => {
  let service: CandidateProfilesService;

  const profilesTable = new Map<string, CandidateProfileRecord>();

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof QueryCommand) {
        const userId = command.input.ExpressionAttributeValues?.[':userId'] as string;
        const found = Array.from(profilesTable.values()).find(
          (profile) => profile.userId === userId,
        );
        return { Items: found ? [found] : [] };
      }

      if (command instanceof GetCommand) {
        const id = String(command.input.Key?.id);
        return { Item: profilesTable.get(id) };
      }

      if (command instanceof PutCommand) {
        const item = command.input.Item as CandidateProfileRecord;
        profilesTable.set(item.id, { ...item });
        return {};
      }

      return {};
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    profilesTable.clear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CandidateProfilesService,
        {
          provide: 'DYNAMO_CLIENT',
          useValue: dynamoClientMock,
        },
      ],
    }).compile();

    service = module.get<CandidateProfilesService>(CandidateProfilesService);
  });

  it('returns null when profile is not found by userId', async () => {
    const result = await service.getByUserId('user-missing');

    expect(result).toBeNull();
  });

  it('creates profile when upserting a new user', async () => {
    const result = await service.upsertByUserId('user-1', {
      name: 'John Doe',
      email: 'john@example.com',
    });

    expect(result.userId).toBe('user-1');
    expect(result.name).toBe('John Doe');
    expect(result.email).toBe('john@example.com');
    expect(result.id).toBeDefined();
    expect(result.createdAt).toBeGreaterThan(0);
    expect(result.updatedAt).toBeGreaterThan(0);

    const persisted = Array.from(profilesTable.values())[0];
    expect(persisted.userId).toBe('user-1');
  });

  it('preserves createdAt and updates updatedAt when profile already exists', async () => {
    profilesTable.set('candidate-1', {
      id: 'candidate-1',
      userId: 'user-1',
      name: 'Old Name',
      createdAt: 100,
      updatedAt: 100,
      masterData: { summary: 'old' },
    });

    const result = await service.upsertByUserId('user-1', {
      name: 'New Name',
    });

    expect(result.id).toBe('candidate-1');
    expect(result.name).toBe('New Name');
    expect(result.createdAt).toBe(100);
    expect(result.updatedAt).toBeGreaterThan(100);
    expect(result.masterData).toEqual({ summary: 'old' });
  });

  it('throws NotFoundException when updating masterData for missing profile', async () => {
    await expect(
      service.updateMasterDataByUserId('missing-user', { summary: 'x' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('updates masterData for existing profile', async () => {
    profilesTable.set('candidate-2', {
      id: 'candidate-2',
      userId: 'user-2',
      name: 'Ana',
      createdAt: 10,
      updatedAt: 20,
      masterData: { summary: 'old' },
    });

    const result = await service.updateMasterDataByUserId('user-2', {
      summary: 'new',
      skills: ['NestJS'],
    });

    expect(result.id).toBe('candidate-2');
    expect(result.masterData).toEqual(
      expect.objectContaining({
        summary: 'new',
      }),
    );
    expect(result.updatedAt).toBeGreaterThan(20);
  });
});
