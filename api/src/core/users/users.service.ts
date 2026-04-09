/* eslint-disable */
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Inject,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import { UserRole } from './entities/user-role.enum';

export interface UserRecord {
  id: string;
  nome: string;
  email: string;
  senha?: string;
  googleId?: string;
  avatarUrl?: string;
  role?: UserRole;
}

export interface PublicUser {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
}

export interface PaginatedUsersResult {
  items: PublicUser[];
  nextCursor: string | null;
}
 
@Injectable()
export class UsersService {
  private readonly tableName = process.env.TABLE_USERS ?? 'Users';
  private readonly emailIndexName = 'EmailIndex';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const emailNormalized = createUserDto.email.trim().toLowerCase();
    const duplicate = await this.findOneByEmail(emailNormalized);
    if (duplicate) {
      throw new ConflictException('Este e-mail já está cadastrado.');
    }

    const userId = uuidv4();
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUserDto.senha, saltRounds);

    const params = {
      TableName: this.tableName,
      Item: {
        id: userId,
        nome: createUserDto.nome,
        email: emailNormalized,
        senha: hashedPassword,
        role: UserRole.USER,
      },
      ConditionExpression: 'attribute_not_exists(id)',
    };

    await this.dynamoClient.send(new PutCommand(params));

    return {
      id: userId,
      nome: createUserDto.nome,
      email: emailNormalized,
      role: UserRole.USER,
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
        googleId: existingUser.googleId ?? params.googleId,
        avatarUrl: params.avatarUrl ?? existingUser.avatarUrl,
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
    const newGoogleUser: UserRecord = {
      id: userId,
      nome: params.nome,
      email: emailNormalized,
      googleId: params.googleId,
      avatarUrl: params.avatarUrl,
      role: UserRole.USER,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: newGoogleUser,
        ConditionExpression: 'attribute_not_exists(id)',
      }),
    );

    return newGoogleUser;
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

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          id: userId,
          nome,
          email,
          senha,
          role: user.role ?? UserRole.USER,
        },
      }),
    );

    return {
      id: userId,
      nome,
      email,
      role: user.role ?? UserRole.USER,
    };
  }

  async findAll(limit = 25, cursor?: string): Promise<PaginatedUsersResult> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const params = {
      TableName: this.tableName,
      Limit: safeLimit,
      ExclusiveStartKey: cursor ? { id: cursor } : undefined,
    };
    const result = await this.dynamoClient.send(new ScanCommand(params));
    const items = (result.Items ?? []).map((item) =>
      this.toPublicUser(item as UserRecord),
    );
    return {
      items,
      nextCursor: (result.LastEvaluatedKey?.id as string | undefined) ?? null,
    };
  }

  async findOneByEmail(email: string): Promise<UserRecord | undefined> {
    const params = {
      TableName: this.tableName,
      IndexName: this.emailIndexName,
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email,
      },
      Limit: 1,
    };

    try {
      const result = await this.dynamoClient.send(new QueryCommand(params));
      if (result.Items && result.Items.length > 0) {
        return result.Items[0] as UserRecord;
      } else {
        return undefined;
      }
    } catch (error) {
      return undefined;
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

  private toPublicUser(user: UserRecord): PublicUser {
    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role ?? UserRole.USER,
    };
  }
}
