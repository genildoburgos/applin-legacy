import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { RedisService } from '../../redis/redis.service';

export type SandboxMessageDirection = 'inbound' | 'outbound';

export interface SandboxMessage {
  id: string;
  direction: SandboxMessageDirection;
  instance: string;
  number: string;
  text: string;
  createdAt: string;
}

export interface SandboxSession {
  sessionId: string;
  instance: string;
  number: string;
  createdAt: string;
  updatedAt: string;
  messages: SandboxMessage[];
}

export interface SandboxMessageInput {
  instance: string;
  number: string;
  text: string;
}

@Injectable()
export class EvolutionSandboxStore {
  private static readonly MAX_MESSAGES = 200;
  private readonly memory = new Map<string, SandboxSession>();

  constructor(private readonly redis: RedisService) {}

  async get(instance: string, number: string): Promise<SandboxSession> {
    const key = this.key(instance, number);
    const inMemory = this.memory.get(key);
    if (inMemory) return inMemory;

    const saved = await this.redis.get<SandboxSession>(key);
    if (saved) {
      this.memory.set(key, saved);
      return saved;
    }

    const now = new Date().toISOString();
    const session: SandboxSession = {
      sessionId: randomUUID(),
      instance,
      number,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    await this.save(key, session);
    return session;
  }

  async appendIncoming(input: SandboxMessageInput): Promise<SandboxSession> {
    return this.append(input, 'inbound');
  }

  async appendOutgoing(input: SandboxMessageInput): Promise<SandboxSession> {
    return this.append(input, 'outbound');
  }

  async clear(instance: string, number: string): Promise<SandboxSession> {
    const session = await this.get(instance, number);
    session.messages = [];
    session.updatedAt = new Date().toISOString();
    await this.save(this.key(instance, number), session);
    return session;
  }

  async newSession(instance: string, number: string): Promise<SandboxSession> {
    const now = new Date().toISOString();
    const session: SandboxSession = {
      sessionId: randomUUID(),
      instance,
      number,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    await this.save(this.key(instance, number), session);
    return session;
  }

  private async append(input: SandboxMessageInput, direction: SandboxMessageDirection): Promise<SandboxSession> {
    const session = await this.get(input.instance, input.number);
    session.messages = [
      ...session.messages,
      {
        id: randomUUID(),
        direction,
        instance: input.instance,
        number: input.number,
        text: input.text,
        createdAt: new Date().toISOString(),
      },
    ].slice(-EvolutionSandboxStore.MAX_MESSAGES);
    session.updatedAt = new Date().toISOString();
    await this.save(this.key(input.instance, input.number), session);
    return session;
  }

  private async save(key: string, session: SandboxSession): Promise<void> {
    this.memory.set(key, session);
    await this.redis.set(key, session);
  }

  private key(instance: string, number: string): string {
    return `whatsapp:sandbox:${encodeURIComponent(instance)}:${encodeURIComponent(number)}`;
  }
}
