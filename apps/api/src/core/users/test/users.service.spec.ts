/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { UsersService } from '../users.service';
import { GetCommand, PutCommand, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateMeDto } from '../dto/update-me.dto';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { UserRole } from '../entities/user-role.enum';
import { MailService } from '../../../infrastructure/mail/mail.service';

// Mock das dependências externas
jest.mock('bcryptjs');
jest.mock('uuid');

const mockDynamoClient = {
  send: jest.fn(),
};

const mockMailService = {
  sendEmail: jest.fn(),
  sendEmailConfirmationCode: jest.fn(),
  sendWelcomeEmail: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: 'DYNAMO_CLIENT',
          useValue: mockDynamoClient,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // =================================================================
  // Testes para o método create
  // =================================================================
  describe('create', () => {
    const createUserDto: CreateUserDto = {
      nome: 'Test User',
      email: 'test@example.com',
      senha: 'password123',
    };

    it('should hash password, create a user, and return user data without the password', async () => {
      // Arrange
      const mockUserId = 'test-uuid';
      const mockHashedPassword = 'hashed_password';
      (uuidv4 as jest.Mock).mockReturnValue(mockUserId);
      (bcrypt.hash as jest.Mock).mockResolvedValue(mockHashedPassword);
      mockMailService.sendEmailConfirmationCode.mockResolvedValue(undefined);
      mockDynamoClient.send
        .mockResolvedValueOnce({ Items: [] })
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({});

      // Act
      const result = await service.create(createUserDto);

      // Assert
      expect(uuidv4).toHaveBeenCalledTimes(1);
      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.senha, 10);
      expect(mockDynamoClient.send).toHaveBeenCalledTimes(3);

      const queryCommand = (mockDynamoClient.send.mock.calls[0][0] as QueryCommand)
        .input;
      expect(queryCommand.ExpressionAttributeValues).toEqual({
        ':email': createUserDto.email,
      });

      const putCommand = (mockDynamoClient.send.mock.calls[1][0] as PutCommand).input;
      expect(putCommand.TableName).toBe('Users');
      expect(putCommand.ConditionExpression).toBe('attribute_not_exists(id)');
      expect(putCommand.Item).toEqual({
        id: mockUserId,
        nome: createUserDto.nome,
        email: createUserDto.email,
        createdAt: expect.any(Number),
        senha: mockHashedPassword,
        role: UserRole.USER,
        credits: 1,
        creditsExpiry: expect.any(String),
        isEmailConfirmed: false,
      });

      expect(result).toEqual({
        id: mockUserId,
        nome: createUserDto.nome,
        email: createUserDto.email,
        role: UserRole.USER,
        isEmailConfirmed: false,
      });
      expect(result).not.toHaveProperty('senha');
      expect(mockMailService.sendEmailConfirmationCode).toHaveBeenCalledWith(
        expect.objectContaining({
          to: createUserDto.email,
          nome: createUserDto.nome,
        }),
      );
    });

    it('should reject duplicate email with ConflictException', async () => {
      mockDynamoClient.send.mockResolvedValue({
        Items: [
          {
            id: 'existing-id',
            email: createUserDto.email,
            nome: 'Other',
            senha: 'hash',
          },
        ],
      });

      await expect(service.create(createUserDto)).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(mockDynamoClient.send).toHaveBeenCalledTimes(1);
    });

    it('should treat email case-insistently when checking duplicates', async () => {
      const dto: CreateUserDto = {
        ...createUserDto,
        email: 'Test@Example.COM',
      };
      mockDynamoClient.send.mockResolvedValue({
        Items: [
          {
            id: 'existing-id',
            email: 'test@example.com',
            nome: 'Other',
            senha: 'hash',
          },
        ],
      });

      await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    });

    it('should keep user creation even when confirmation code delivery fails', async () => {
      const mockUserId = 'test-uuid';
      (uuidv4 as jest.Mock).mockReturnValue(mockUserId);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockDynamoClient.send
        .mockResolvedValueOnce({ Items: [] })
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({});
      mockMailService.sendEmailConfirmationCode.mockRejectedValueOnce(new Error('mail down'));

      await expect(service.create(createUserDto)).resolves.toEqual({
        id: mockUserId,
        nome: createUserDto.nome,
        email: createUserDto.email,
        role: UserRole.USER,
        isEmailConfirmed: false,
      });
      expect(mockMailService.sendEmailConfirmationCode).toHaveBeenCalledTimes(1);
    });
  });

  describe('resendEmailConfirmationCode', () => {
    it('throws service unavailable when resend delivery fails', async () => {
      mockDynamoClient.send
        .mockResolvedValueOnce({
          Items: [
            {
              id: 'user-1',
              nome: 'User',
              email: 'user@example.com',
              senha: 'hash',
              isEmailConfirmed: false,
            },
          ],
        })
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({});
      mockMailService.sendEmailConfirmationCode.mockRejectedValueOnce(
        new Error('mail down'),
      );

      await expect(
        service.resendEmailConfirmationCode('user@example.com'),
      ).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });

  describe('findOrCreateByGoogleProfile', () => {
    it('sends welcome email when creating a new Google user', async () => {
      (uuidv4 as jest.Mock).mockReturnValue('google-user-1');
      mockDynamoClient.send
        .mockResolvedValueOnce({ Items: [] })
        .mockResolvedValueOnce({});
      mockMailService.sendWelcomeEmail.mockResolvedValue(undefined);

      const result = await service.findOrCreateByGoogleProfile({
        email: 'google@example.com',
        googleId: 'gid-1',
        nome: 'Google User',
      });

      expect(result.id).toBe('google-user-1');
      const putCommand = mockDynamoClient.send.mock.calls[1][0] as PutCommand;
      expect(putCommand.input.Item).toEqual(
        expect.objectContaining({
          credits: 1,
          creditsExpiry: expect.any(String),
        }),
      );
      expect(mockMailService.sendWelcomeEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'google@example.com',
          nome: 'Google User',
        }),
      );
    });

    it('does not send welcome email for existing Google user', async () => {
      mockDynamoClient.send
        .mockResolvedValueOnce({
          Items: [
            {
              id: 'user-1',
              email: 'google@example.com',
              nome: 'Existing',
              role: UserRole.USER,
            },
          ],
        })
        .mockResolvedValueOnce({});
      mockMailService.sendWelcomeEmail.mockResolvedValue(undefined);

      await service.findOrCreateByGoogleProfile({
        email: 'google@example.com',
        googleId: 'gid-1',
        nome: 'Google User',
      });

      expect(mockMailService.sendWelcomeEmail).not.toHaveBeenCalled();
    });
  });

  describe('updateMe', () => {
    const userId = 'user-1';
    const existingUser = {
      id: userId,
      nome: 'Old',
      email: 'old@example.com',
      senha: 'stored_hash',
      role: UserRole.USER,
    };

    beforeEach(() => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new_hash');
    });

    it('should update nome', async () => {
      mockDynamoClient.send
        .mockResolvedValueOnce({ Item: existingUser })
        .mockResolvedValueOnce({});

      const dto: UpdateMeDto = { nome: 'New Name' };
      const result = await service.updateMe(userId, dto);

      expect(result.nome).toBe('New Name');
      expect(result.email).toBe(existingUser.email);
      const put = (mockDynamoClient.send.mock.calls[1][0] as PutCommand).input;
      expect(put.Item?.nome).toBe('New Name');
    });

    it('should change password when senhaAtual is valid', async () => {
      mockDynamoClient.send
        .mockResolvedValueOnce({ Item: { ...existingUser } })
        .mockResolvedValueOnce({});

      await service.updateMe(userId, {
        senhaAtual: 'oldplain',
        novaSenha: 'newpass12',
      });

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'oldplain',
        'stored_hash',
      );
      const put = (mockDynamoClient.send.mock.calls[1][0] as PutCommand).input;
      expect(put.Item?.senha).toBe('new_hash');
    });
  });

  // =================================================================
  // Testes para o método findAll
  // =================================================================
  describe('findAll', () => {
    it('should return an array of users without their passwords', async () => {
      // Arrange
      const mockUsersFromDb = [
        {
          id: '1',
          nome: 'User One',
          email: 'one@test.com',
          senha: 'hash1',
          role: UserRole.USER,
          createdAt: 1000,
        },
        {
          id: '2',
          nome: 'User Two',
          email: 'two@test.com',
          senha: 'hash2',
          role: UserRole.ADMIN,
          createdAt: 2000,
        },
      ];
      mockDynamoClient.send.mockResolvedValue({
        Items: mockUsersFromDb,
        LastEvaluatedKey: undefined,
      });

      // Act
      const result = await service.findAll(1);

      // Assert
      expect(mockDynamoClient.send).toHaveBeenCalled();
      expect(result.items).toHaveLength(1);
      expect(result.items[0]).toEqual({
        id: '2',
        nome: 'User Two',
        email: 'two@test.com',
        role: UserRole.ADMIN,
        isEmailConfirmed: true,
        createdAt: 2000,
        credits: undefined,
        creditsExpiry: undefined,
        accountPlan: undefined,
        freeCreditsUsed: undefined,
        avatarUrl: undefined,
        isGoogleLinked: false,
      });
      expect(result.items[0]).not.toHaveProperty('senha');
      expect(result.totalUsers).toBe(2);
      expect(result.nextCursor).toEqual(expect.any(String));
    });

    it('should return an empty array if no users are found', async () => {
      // Arrange
      mockDynamoClient.send.mockResolvedValue({ Items: [] });

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toEqual({ items: [], totalUsers: 0, nextCursor: null });
    });

    it('normalizes credits from string when listing users', async () => {
      mockDynamoClient.send.mockResolvedValue({
        Items: [
          {
            id: '1',
            nome: 'User One',
            email: 'one@test.com',
            role: UserRole.USER,
            credits: '3',
            createdAt: 1000,
          },
        ],
        LastEvaluatedKey: undefined,
      });

      const result = await service.findAll(10);

      expect(result.items).toHaveLength(1);
      expect(result.items[0].credits).toBe(3);
    });
  });

  // =================================================================
  // Testes para o método findOneByEmail
  // =================================================================
  describe('findOneByEmail', () => {
    const email = 'found@example.com';
    const mockUserFromDb = { id: 'user-found-id', nome: 'Found User', email, senha: 'hashed_password' };

    it('should return a user when found by email', async () => {
      // Arrange
      mockDynamoClient.send.mockResolvedValue({ Items: [mockUserFromDb] });

      // Act
      const result = await service.findOneByEmail(email);

      // Assert
      const queryCommand = (mockDynamoClient.send.mock.calls[0][0] as QueryCommand).input;
      expect(queryCommand.KeyConditionExpression).toBe('email = :email');
      expect(queryCommand.ExpressionAttributeValues).toEqual({ ':email': email });
      expect(result).toEqual(mockUserFromDb);
    });

    it('should return undefined when no user is found', async () => {
      // Arrange
      mockDynamoClient.send.mockResolvedValue({ Items: [] });

      // Act
      const result = await service.findOneByEmail(email);

      // Assert
      expect(result).toBeUndefined();
    });

    it('should throw InternalServerErrorException if the database call fails', async () => {
      // Arrange
      mockDynamoClient.send.mockRejectedValue(new Error('DB Error'));

      // Act
      await expect(service.findOneByEmail(email)).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
    });
  });

  describe('replacePasswordById', () => {
    it('hashes and persists the new password while preserving user fields', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('reset_hash');
      mockDynamoClient.send
        .mockResolvedValueOnce({
          Item: {
            id: 'user-1',
            nome: 'User',
            email: 'user@example.com',
            senha: 'old_hash',
            role: UserRole.USER,
            credits: 3,
            accountPlan: 'CLASSIC',
          },
        })
        .mockResolvedValueOnce({});

      await service.replacePasswordById('user-1', 'novaSenha123');

      expect(bcrypt.hash).toHaveBeenCalledWith('novaSenha123', 10);
      const getInput = (mockDynamoClient.send.mock.calls[0][0] as GetCommand).input;
      expect(getInput.Key).toEqual({ id: 'user-1' });
      const putInput = (mockDynamoClient.send.mock.calls[1][0] as PutCommand).input;
      expect(putInput.Item).toEqual({
        id: 'user-1',
        nome: 'User',
        email: 'user@example.com',
        senha: 'reset_hash',
        role: UserRole.USER,
        credits: 3,
        accountPlan: 'CLASSIC',
        creditsExpiry: expect.any(String),
      });
    });
  });
});
