/* eslint-disable */
import { Injectable, Inject, Logger, InternalServerErrorException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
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
  senha: string;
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

  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const userId = uuidv4();
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUserDto.senha, saltRounds);

    const params = {
      TableName: this.tableName,
      Item: {
        id: userId,
        nome: createUserDto.nome,
        email: createUserDto.email,
        senha: hashedPassword,
        role: UserRole.USER,
      },
    };

    await this.dynamoClient.send(new PutCommand(params));

    return {
      id: userId,
      nome: createUserDto.nome,
      email: createUserDto.email,
      role: UserRole.USER,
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
