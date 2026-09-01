/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { S3Service } from '../s3.service';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { InternalServerErrorException } from '@nestjs/common';

const mockSend = jest.fn();
jest.mock('@aws-sdk/client-s3', () => {
  return {
    S3Client: jest.fn(() => ({
      send: mockSend,
    })),
    PutObjectCommand: jest.fn(),
    DeleteObjectCommand: jest.fn(),
  };
});

describe('S3Service', () => {
  let service: S3Service;
  let configService: ConfigService;

  const mockConfig = {
    AWS_REGION: 'us-east-1',
    PROVIDER_BUCKET: 'mock-bucket',
    PROVIDER_ACCESS_KEY_ID: 'mock-key-id',
    PROVIDER_SECRET_ACCESS_KEY: 'mock-secret',
    AWS_SESSION_TOKEN: 'mock-token',
  };

  beforeEach(async () => {
    mockSend.mockClear();
    (PutObjectCommand as unknown as jest.Mock).mockClear();
    (DeleteObjectCommand as unknown as jest.Mock).mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        S3Service,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn((key: string) => mockConfig[key]),
            get: jest.fn(() => undefined),
          },
        },
      ],
    }).compile();

    service = module.get<S3Service>(S3Service);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('uploadBufferWithKey', () => {
    it('should upload a buffer and return only its private object key', async () => {
      mockSend.mockResolvedValue({});

      await expect(
        service.uploadBufferWithKey(
          Buffer.from('content'),
          'kits/kit-1/file.pdf',
          'application/pdf',
        ),
      ).resolves.toEqual({ key: 'kits/kit-1/file.pdf' });

      expect(PutObjectCommand).toHaveBeenCalledWith(
        expect.objectContaining({
          Key: 'kits/kit-1/file.pdf',
          ContentType: 'application/pdf',
        }),
      );
    });
  });

  describe('deleteFile', () => {
    const fileKey = 'images/user-123/some-uuid.jpg';

    it('should delete a file successfully', async () => {
      mockSend.mockResolvedValue({});
      await service.deleteFile(fileKey);
      expect(DeleteObjectCommand).toHaveBeenCalledWith({
        Bucket: mockConfig.PROVIDER_BUCKET,
        Key: fileKey,
      });
      expect(mockSend).toHaveBeenCalledTimes(1);
    });

    it('should throw an InternalServerErrorException if the S3 delete fails', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      mockSend.mockRejectedValue(new Error('S3 Error'));

      await expect(service.deleteFile(fileKey)).rejects.toThrow(
        new InternalServerErrorException('Error deleting file'),
      );

      consoleErrorSpy.mockRestore();
    });
  });
});
