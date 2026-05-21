 
import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Inject,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { UserRole } from './entities/user-role.enum';
import { MailService } from '../../infrastructure/mail/mail.service';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';

export interface UserRecord {
  id: string;
  nome: string;
  email: string;
  createdAt?: number;
  senha?: string;
  googleId?: string;
  avatarUrl?: string;
  role?: UserRole;
  credits?: number;
  creditsExpiry?: string;
  accountPlan?: string;
  freeCreditsUsed?: boolean;
  isEmailConfirmed?: boolean;
}

export interface PublicUser {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  isEmailConfirmed: boolean;
  createdAt?: number;
  credits?: number | string;
  creditsExpiry?: string;
  accountPlan?: string;
  freeCreditsUsed?: boolean;
  avatarUrl?: string;
  isGoogleLinked?: boolean;
}

interface EmailConfirmationRecord {
  id: string;
  type: 'EMAIL_CONFIRMATION_CODE';
  userId: string;
  email: string;
  code: string;
  expiresAt: number;
  ttl: number;
  createdAt: number;
}

export interface PaginatedUsersResult {
  items: PublicUser[];
  totalUsers: number;
  nextCursor: string | null;
}

@Injectable()
export class UsersService {
  private static readonly FREE_WELCOME_CREDITS = 1;
  private static readonly FREE_CREDITS_EXPIRY_DAYS = 7;
  private static readonly PAID_CREDITS_EXPIRY_DAYS = 30;
  private static readonly LEGACY_CREDITS_EXPIRY_DAYS =
    UsersService.PAID_CREDITS_EXPIRY_DAYS;
  private readonly tableName = process.env.TABLE_USERS ?? 'Users';
  private readonly emailIndexName = 'EmailIndex';
  private readonly emailConfirmationTtlSeconds = Number(
    process.env.EMAIL_CONFIRMATION_TTL_SECONDS ?? 900,
  );
  private readonly emailConfirmationPrefix = 'email-confirmation#';
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly mailService: MailService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
  ) { }

  async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const emailNormalized = createUserDto.email.trim().toLowerCase();
    const candidates = await this.findByEmailCandidates(emailNormalized);
    if (candidates.length > 0) {
      throw new ConflictException(
        'Já existe uma conta para este e-mail. Faça login para continuar.',
      );
    }

    const userId = uuidv4();
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUserDto.senha, saltRounds);

    const initialExpiry = this.buildFreeCreditsExpiryDate();

    const params = {
      TableName: this.tableName,
      Item: {
        id: userId,
        nome: createUserDto.nome,
        email: emailNormalized,
        createdAt: Date.now(),
        senha: hashedPassword,
        role: UserRole.USER,
        credits: UsersService.FREE_WELCOME_CREDITS,
        creditsExpiry: initialExpiry.toISOString(),
        isEmailConfirmed: false,
      },
      ConditionExpression: 'attribute_not_exists(id)',
    };

    await this.dynamoClient.send(new PutCommand(params));

    await this.issueEmailConfirmationCode({
      userId,
      nome: createUserDto.nome,
      email: emailNormalized,
    });
    this.emitOperationalEvent({
      event: 'USER_REGISTERED',
      level: 'info',
      message: 'User account created (local)',
      userId,
      userEmailMasked: emailNormalized,
    });

    return {
      id: userId,
      nome: createUserDto.nome,
      email: emailNormalized,
      role: UserRole.USER,
      isEmailConfirmed: false,
    };
  }

  async findOrCreateByGoogleProfile(params: {
    email: string;
    googleId: string;
    nome: string;
    avatarUrl?: string;
  }): Promise<UserRecord> {
    const emailNormalized = params.email.trim().toLowerCase();
    const existingUser = await this.findOneByEmail(emailNormalized);

    if (existingUser) {
      const mergedUser: UserRecord = {
        ...existingUser,
        createdAt: existingUser.createdAt ?? Date.now(),
        googleId: existingUser.googleId ?? params.googleId,
        avatarUrl: params.avatarUrl ?? existingUser.avatarUrl,
        isEmailConfirmed: true,
      };

      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.tableName,
          Item: mergedUser,
        }),
      );

      return mergedUser;
    }

    const userId = uuidv4();
    const initialExpiry = this.buildFreeCreditsExpiryDate();

    const newGoogleUser: UserRecord = {
      id: userId,
      nome: params.nome,
      email: emailNormalized,
      createdAt: Date.now(),
      googleId: params.googleId,
      avatarUrl: params.avatarUrl,
      role: UserRole.USER,
      credits: UsersService.FREE_WELCOME_CREDITS,
      creditsExpiry: initialExpiry.toISOString(),
      isEmailConfirmed: true,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: newGoogleUser,
        ConditionExpression: 'attribute_not_exists(id)',
      }),
    );
    this.emitOperationalEvent({
      event: 'USER_REGISTERED',
      level: 'info',
      message: 'User account created (google)',
      userId: newGoogleUser.id,
      userEmailMasked: newGoogleUser.email,
    });

    await this.sendWelcomeEmail(newGoogleUser);

    return newGoogleUser;
  }

  async resendEmailConfirmationCode(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const candidates = await this.findByEmailCandidates(normalizedEmail);
    const user = candidates.find(
      (candidate) =>
        typeof candidate.senha === 'string' &&
        candidate.senha.length > 0 &&
        candidate.isEmailConfirmed === false,
    );

    if (!user) {
      return;
    }

    const wasSent = await this.issueEmailConfirmationCode({
      userId: user.id,
      nome: user.nome,
      email: user.email,
    });

    if (!wasSent) {
      throw new ServiceUnavailableException(
        'Não foi possível reenviar o código no momento. Tente novamente em alguns minutos.',
      );
    }
  }

  async confirmEmailWithCode(
    email: string,
    code: string,
  ): Promise<PublicUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = code.trim();
    const candidates = await this.findByEmailCandidates(normalizedEmail);
    const user = candidates.find(
      (candidate) =>
        typeof candidate.senha === 'string' &&
        candidate.senha.length > 0 &&
        candidate.isEmailConfirmed === false,
    );

    if (!user) {
      const confirmedLocalAccount = candidates.find(
        (candidate) =>
          typeof candidate.senha === 'string' &&
          candidate.senha.length > 0 &&
          candidate.isEmailConfirmed !== false,
      );
      if (confirmedLocalAccount) {
        return this.toPublicUser(confirmedLocalAccount);
      }
      throw new BadRequestException('Código inválido ou expirado.');
    }

    const codeRecord = await this.getEmailConfirmationRecord(user.id);
    const nowInSeconds = Math.floor(Date.now() / 1000);

    const isCodeValid =
      !!codeRecord &&
      codeRecord.code === normalizedCode &&
      codeRecord.email === normalizedEmail &&
      codeRecord.expiresAt > nowInSeconds;

    if (!isCodeValid) {
      throw new BadRequestException('Código inválido ou expirado.');
    }

    const initialExpiry = this.buildFreeCreditsExpiryDate();

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          ...user,
          isEmailConfirmed: true,
          role: user.role ?? UserRole.USER,
          credits:
            typeof user.credits === 'number'
              ? user.credits
              : UsersService.FREE_WELCOME_CREDITS,
          creditsExpiry: user.creditsExpiry ?? initialExpiry.toISOString(),
        },
      }),
    );

    await this.dynamoClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: {
          id: this.buildEmailConfirmationId(user.id),
        },
      }),
    );

    await this.sendWelcomeEmail({
      id: user.id,
      nome: user.nome,
      email: user.email,
    });

    return this.toPublicUser({
      ...user,
      isEmailConfirmed: true,
    });
  }

  async checkAndMarkFreeCredit(userId: string): Promise<boolean> {
    try {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: userId },
          ConditionExpression:
            'attribute_exists(id) AND (attribute_not_exists(freeCreditsUsed) OR freeCreditsUsed = :false)',
          UpdateExpression: 'SET freeCreditsUsed = :true',
          ExpressionAttributeValues: {
            ':true': true,
            ':false': false,
          },
        }),
      );
      return true; // Se a requisição passou na ConditionExpression, era o primeiro (livre)
    } catch (error: unknown) {
      if (
        error instanceof ConditionalCheckFailedException ||
        (typeof error === 'object' &&
          error !== null &&
          'name' in error &&
          (error as { name: string }).name === 'ConditionalCheckFailedException')
      ) {
        return false; // freeCreditsUsed já era true
      }
      throw error;
    }
  }

  async consumeCreditAtomic(
    userId: string,
    context?: { requestId?: string; candidateId?: string },
  ): Promise<number> {
    const nowDate = new Date();
    const now = nowDate.toISOString();
    await this.backfillLegacyCreditsExpiry(userId, nowDate, context);

    try {
      const result = await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: userId },
          ConditionExpression:
            'attribute_exists(id) AND attribute_exists(credits) AND credits > :zero AND attribute_exists(creditsExpiry) AND creditsExpiry >= :now',
          UpdateExpression: 'SET credits = credits - :one, lastResumeAt = :now, followUpEmailSent = :false',
          ExpressionAttributeValues: {
            ':zero': 0,
            ':one': 1,
            ':now': now,
            ':false': false,
          },
          ReturnValues: 'UPDATED_NEW',
        }),
      );

      const credits =
        typeof result.Attributes?.credits === 'number'
          ? result.Attributes.credits
          : 0;
      this.logger.log(
        JSON.stringify({
          event: 'CREDIT_CONSUMED',
          userId,
          requestId: context?.requestId,
          candidateId: context?.candidateId,
          credits,
        }),
      );
      this.emitOperationalEvent({
        event: 'CREDIT_CONSUMED',
        level: 'info',
        message: 'Credit consumed',
        requestId: context?.requestId,
        userId,
      });
      return credits;
    } catch (error: unknown) {
      if (this.isConditionalCheckFailed(error)) {
        this.logger.warn(
          JSON.stringify({
            event: 'CREDIT_DENIED_NO_BALANCE',
            userId,
            requestId: context?.requestId,
            candidateId: context?.candidateId,
          }),
        );
        this.emitOperationalEvent({
          event: 'CREDIT_DENIED_NO_BALANCE',
          level: 'warn',
          message: 'Credit denied due to insufficient balance',
          requestId: context?.requestId,
          userId,
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          critical: true,
        });
        throw new HttpException(
          {
            errorCode: 'INSUFFICIENT_CREDITS',
            code: 'INSUFFICIENT_CREDITS',
            message: 'Créditos insuficientes para gerar currículo.',
          },
          HttpStatus.PAYMENT_REQUIRED,
        );
      }

      throw error;
    }
  }

  async refundCredit(
    userId: string,
    context?: { requestId?: string; candidateId?: string; resumeId?: string },
  ): Promise<number> {
    const result = await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: userId },
        ConditionExpression: 'attribute_exists(id)',
        UpdateExpression: 'SET credits = if_not_exists(credits, :zero) + :one',
        ExpressionAttributeValues: {
          ':zero': 0,
          ':one': 1,
        },
        ReturnValues: 'UPDATED_NEW',
      }),
    );

    const credits =
      typeof result.Attributes?.credits === 'number'
        ? result.Attributes.credits
        : 0;
    this.logger.log(
      JSON.stringify({
        event: 'CREDIT_REFUNDED',
        userId,
        requestId: context?.requestId,
        candidateId: context?.candidateId,
        resumeId: context?.resumeId,
        credits,
      }),
    );
    this.emitOperationalEvent({
      event: 'CREDIT_REFUNDED',
      level: 'info',
      message: 'Credit refunded',
      requestId: context?.requestId,
      userId,
    });
    return credits;
  }

  async addCredits(
    userId: string,
    amount: number,
    context?: { requestId?: string; paymentId?: string; reason?: string },
  ): Promise<number> {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new BadRequestException('amount must be a positive integer.');
    }

    const user = await this.findOneById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    const topUpExpiry = this.buildTopUpCreditsExpiryDate(
      user.creditsExpiry,
    ).toISOString();

    const result = await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: userId },
        ConditionExpression: 'attribute_exists(id)',
        UpdateExpression: 'SET credits = if_not_exists(credits, :zero) + :amount, creditsExpiry = :creditsExpiry',
        ExpressionAttributeValues: {
          ':zero': 0,
          ':amount': amount,
          ':creditsExpiry': topUpExpiry,
        },
        ReturnValues: 'UPDATED_NEW',
      }),
    );

    const credits =
      typeof result.Attributes?.credits === 'number'
        ? result.Attributes.credits
        : 0;
    this.logger.log(
      JSON.stringify({
        event: 'CREDIT_ADDED',
        userId,
        amount,
        credits,
        requestId: context?.requestId,
        paymentId: context?.paymentId,
        reason: context?.reason,
      }),
    );
    this.emitOperationalEvent({
      event: 'CREDIT_ADDED',
      level: 'info',
      message: 'Credits added',
      requestId: context?.requestId,
      userId,
      userEmailMasked: user.email,
    });
    return credits;
  }

  async updateMe(userId: string, dto: UpdateMeDto): Promise<PublicUser> {
    const user = await this.findOneById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    let nome = user.nome;
    let email = user.email;
    let senha = user.senha;

    if (dto.nome !== undefined) {
      nome = dto.nome;
    }

    if (dto.email !== undefined) {
      const normalized = dto.email.trim().toLowerCase();
      if (normalized !== user.email) {
        const other = await this.findOneByEmail(normalized);
        if (other && other.id !== userId) {
          throw new ConflictException('Este e-mail já está cadastrado.');
        }
        email = normalized;
      }
    }

    if (dto.novaSenha != null && dto.novaSenha.length > 0) {
      const currentPassword =
        typeof user.senha === 'string' && user.senha.length > 0
          ? user.senha
          : undefined;
      const hasCurrentPassword = !!currentPassword;

      if (!hasCurrentPassword) {
        senha = await bcrypt.hash(dto.novaSenha, 10);
      } else if (!dto.senhaAtual) {
        throw new BadRequestException(
          'Informe senhaAtual para alterar a senha.',
        );
      } else {
        const valid = await bcrypt.compare(dto.senhaAtual, currentPassword);
        if (!valid) {
          throw new UnauthorizedException('Senha atual incorreta.');
        }
        senha = await bcrypt.hash(dto.novaSenha, 10);
      }
    }

    const initialExpiry = this.buildFreeCreditsExpiryDate();

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          ...user,
          id: userId,
          nome,
          email,
          senha,
          role: user.role ?? UserRole.USER,
          credits:
            typeof user.credits === 'number'
              ? user.credits
              : UsersService.FREE_WELCOME_CREDITS,
          creditsExpiry: user.creditsExpiry ?? initialExpiry.toISOString(),
        },
      }),
    );

    return {
      id: userId,
      nome,
      email,
      role: user.role ?? UserRole.USER,
      isEmailConfirmed: user.isEmailConfirmed !== false,
    };
  }

  async replacePasswordById(userId: string, plainPassword: string): Promise<void> {
    const user = await this.findOneById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const initialExpiry = this.buildFreeCreditsExpiryDate();

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          ...user,
          senha: hashedPassword,
          role: user.role ?? UserRole.USER,
          credits:
            typeof user.credits === 'number'
              ? user.credits
              : UsersService.FREE_WELCOME_CREDITS,
          creditsExpiry: user.creditsExpiry ?? initialExpiry.toISOString(),
        },
      }),
    );
  }

  async findAll(limit = 25, cursor?: string): Promise<PaginatedUsersResult> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const startOffset = this.decodeUsersCursor(cursor);
    const users = await this.scanAllUsers();
    users.sort((left, right) => {
      const createdAtDiff = (right.createdAt ?? 0) - (left.createdAt ?? 0);
      if (createdAtDiff !== 0) {
        return createdAtDiff;
      }
      return right.id.localeCompare(left.id);
    });

    const endOffset = startOffset + safeLimit;
    const items = users
      .slice(startOffset, endOffset)
      .map((user) => this.toPublicUser(user));

    return {
      items,
      totalUsers: users.length,
      nextCursor:
        endOffset < users.length ? this.encodeUsersCursor(endOffset) : null,
    };
  }

  async findOneByEmail(email: string): Promise<UserRecord | undefined> {
    const matches = await this.findByEmailCandidates(email);
    return matches[0];
  }

  async findByEmailCandidates(email: string): Promise<UserRecord[]> {
    const params = {
      TableName: this.tableName,
      IndexName: this.emailIndexName,
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email,
      },
    };

    try {
      const result = await this.dynamoClient.send(new QueryCommand(params));
      return (result.Items ?? []) as UserRecord[];
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'USER_EMAIL_LOOKUP_FAILED',
          email,
          reason: error instanceof Error ? error.message : 'unknown_error',
        }),
      );
      throw new InternalServerErrorException('Failed to query user by email');
    }
  }

  async findOneById(id: string): Promise<UserRecord | undefined> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    if (!result.Item) {
      return undefined;
    }

    return result.Item as UserRecord;
  }

  async getCredits(
    userId: string,
  ): Promise<{ credits: number; creditsExpiry?: string }> {
    const nowDate = new Date();
    await this.backfillLegacyCreditsExpiry(userId, nowDate, undefined);

    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id: userId },
        ProjectionExpression: 'credits, creditsExpiry',
      }),
    );

    if (!result.Item) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const normalizedCredits = this.normalizeCreditsValue(result.Item.credits);
    const creditsExpiry = result.Item.creditsExpiry as string | undefined;
    const availableCredits = this.computeAvailableCredits(
      normalizedCredits ?? 0,
      creditsExpiry,
      nowDate,
    );

    return {
      credits: availableCredits,
      creditsExpiry,
    };
  }

  private toPublicUser(user: UserRecord): PublicUser {
    const normalizedCredits = this.normalizeCreditsValue(user.credits);
    const creditsExpiry = user.creditsExpiry;
    const availableCredits =
      typeof normalizedCredits === 'number'
        ? this.computeAvailableCredits(normalizedCredits, creditsExpiry)
        : undefined;

    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role ?? UserRole.USER,
      isEmailConfirmed: user.isEmailConfirmed !== false,
      createdAt: user.createdAt,
      credits: availableCredits,
      creditsExpiry,
      accountPlan: user.accountPlan,
      freeCreditsUsed: user.freeCreditsUsed,
      avatarUrl: user.avatarUrl,
      isGoogleLinked: typeof user.googleId === 'string' && user.googleId.length > 0,
    };
  }

  private async scanAllUsers(): Promise<UserRecord[]> {
    const users: UserRecord[] = [];
    let exclusiveStartKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(
        new ScanCommand({
          TableName: this.tableName,
          ExclusiveStartKey: exclusiveStartKey,
        }),
      );
      const pageItems = (result.Items ?? []) as unknown[];
      for (const item of pageItems) {
        if (this.isPrimaryUserRecord(item)) {
          users.push(item);
        }
      }
      exclusiveStartKey = result.LastEvaluatedKey as
        | Record<string, unknown>
        | undefined;
    } while (exclusiveStartKey);

    return users;
  }

  private isPrimaryUserRecord(item: unknown): item is UserRecord {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      return false;
    }
    const candidate = item as Record<string, unknown>;
    if (candidate.type === 'EMAIL_CONFIRMATION_CODE') {
      return false;
    }

    const id = candidate.id;
    const email = candidate.email;
    const nome = candidate.nome;

    if (typeof id !== 'string' || id.startsWith(this.emailConfirmationPrefix)) {
      return false;
    }

    return (
      typeof email === 'string' &&
      email.length > 0 &&
      typeof nome === 'string' &&
      nome.length > 0
    );
  }

  private encodeUsersCursor(offset: number): string {
    return Buffer.from(JSON.stringify({ offset }), 'utf8').toString('base64url');
  }

  private decodeUsersCursor(cursor: string | undefined): number {
    if (!cursor || cursor.trim().length === 0) {
      return 0;
    }

    try {
      const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
      const parsed = JSON.parse(decoded) as { offset?: unknown };
      if (
        typeof parsed.offset === 'number' &&
        Number.isInteger(parsed.offset) &&
        parsed.offset >= 0
      ) {
        return parsed.offset;
      }
      return 0;
    } catch {
      return 0;
    }
  }

  private async issueEmailConfirmationCode(input: {
    userId: string;
    nome?: string;
    email: string;
  }): Promise<boolean> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const nowInSeconds = Math.floor(Date.now() / 1000);
    const expiresAt = nowInSeconds + this.emailConfirmationTtlSeconds;

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          id: this.buildEmailConfirmationId(input.userId),
          type: 'EMAIL_CONFIRMATION_CODE',
          userId: input.userId,
          email: input.email,
          code,
          expiresAt,
          ttl: expiresAt,
          createdAt: nowInSeconds,
        } as EmailConfirmationRecord,
      }),
    );

    try {
      await this.mailService.sendEmailConfirmationCode({
        to: input.email,
        nome: input.nome,
        code,
        expiresInMinutes: Math.max(1, Math.ceil(this.emailConfirmationTtlSeconds / 60)),
      });
      return true;
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'EMAIL_CONFIRMATION_SEND_FAILED',
          userId: input.userId,
          email: input.email,
          reason: error instanceof Error ? error.message : 'unknown_error',
        }),
      );
      return false;
    }
  }

  private buildEmailConfirmationId(userId: string): string {
    return `${this.emailConfirmationPrefix}${userId}`;
  }

  private async getEmailConfirmationRecord(
    userId: string,
  ): Promise<EmailConfirmationRecord | undefined> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          id: this.buildEmailConfirmationId(userId),
        },
      }),
    );

    if (!result.Item) {
      return undefined;
    }

    return result.Item as EmailConfirmationRecord;
  }

  private async backfillLegacyCreditsExpiry(
    userId: string,
    nowDate: Date,
    context?: { requestId?: string; candidateId?: string },
  ): Promise<void> {
    const legacyExpiry = new Date(nowDate);
    legacyExpiry.setDate(
      legacyExpiry.getDate() + UsersService.LEGACY_CREDITS_EXPIRY_DAYS,
    );

    try {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: userId },
          ConditionExpression:
            'attribute_exists(id) AND attribute_exists(credits) AND credits > :zero AND attribute_not_exists(creditsExpiry)',
          UpdateExpression: 'SET creditsExpiry = :legacyExpiry',
          ExpressionAttributeValues: {
            ':zero': 0,
            ':legacyExpiry': legacyExpiry.toISOString(),
          },
        }),
      );

      this.logger.log(
        JSON.stringify({
          event: 'CREDITS_EXPIRY_BACKFILLED',
          userId,
          requestId: context?.requestId,
          candidateId: context?.candidateId,
          creditsExpiry: legacyExpiry.toISOString(),
        }),
      );
      this.emitOperationalEvent({
        event: 'CREDITS_EXPIRY_BACKFILLED',
        level: 'info',
        message: 'Legacy credits expiry backfilled',
        requestId: context?.requestId,
        userId,
      });
    } catch (error: unknown) {
      if (this.isConditionalCheckFailed(error)) {
        return;
      }
      throw error;
    }
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    return (
      error instanceof ConditionalCheckFailedException ||
      (typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name: string }).name === 'ConditionalCheckFailedException')
    );
  }

  private normalizeCreditsValue(value: unknown): number | undefined {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }

    return undefined;
  }

  private buildFreeCreditsExpiryDate(baseDate: Date = new Date()): Date {
    const expiry = new Date(baseDate);
    expiry.setDate(expiry.getDate() + UsersService.FREE_CREDITS_EXPIRY_DAYS);
    return expiry;
  }

  private buildTopUpCreditsExpiryDate(
    existingExpiry?: string,
    baseDate: Date = new Date(),
  ): Date {
    const parsedExisting =
      typeof existingExpiry === 'string' ? new Date(existingExpiry) : undefined;
    const hasValidExisting =
      parsedExisting instanceof Date &&
      !Number.isNaN(parsedExisting.getTime());
    const startingPoint =
      hasValidExisting && parsedExisting > baseDate ? parsedExisting : baseDate;
    const expiry = new Date(startingPoint);
    expiry.setDate(expiry.getDate() + UsersService.PAID_CREDITS_EXPIRY_DAYS);
    return expiry;
  }

  private computeAvailableCredits(
    credits: number,
    creditsExpiry?: string,
    baseDate: Date = new Date(),
  ): number {
    if (!Number.isFinite(credits) || credits <= 0) {
      return 0;
    }

    if (typeof creditsExpiry !== 'string' || creditsExpiry.trim().length === 0) {
      return credits;
    }

    const expiry = new Date(creditsExpiry);
    if (Number.isNaN(expiry.getTime())) {
      return credits;
    }

    return expiry >= baseDate ? credits : 0;
  }

  private async sendWelcomeEmail(input: {
    id: string;
    nome?: string;
    email: string;
  }): Promise<void> {
    try {
      await this.mailService.sendWelcomeEmail({
        to: input.email,
        nome: input.nome,
      });
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'WELCOME_EMAIL_FAILED',
          userId: input.id,
          email: input.email,
          reason: error instanceof Error ? error.message : 'unknown_error',
        }),
      );
    }
  }

  private emitOperationalEvent(input: {
    event: string;
    level: 'info' | 'warn' | 'error';
    message: string;
    requestId?: string;
    userId?: string;
    userEmailMasked?: string;
    statusCode?: number;
    critical?: boolean;
  }): void {
    this.operationalEventsService?.emit(input);
  }

}


