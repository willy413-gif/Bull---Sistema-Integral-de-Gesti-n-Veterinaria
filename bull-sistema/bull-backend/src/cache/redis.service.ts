/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  get(arg0: string) {
    throw new Error('Method not implemented.');
  }
  set(arg0: string, resetCode: string, arg2: number) {
    throw new Error('Method not implemented.');
  }
  private client: Redis;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    this.client = new Redis({
      host: this.config.get<string>('redis.host'),
      port: this.config.get<number>('redis.port'),
      db: this.config.get<number>('redis.db'),
      password: this.config.get<string>('redis.password'),
      lazyConnect: true,
      maxRetriesPerRequest: 3,
    });
    await this.client.connect();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) await this.client.quit();
  }

  getClient(): Redis {
    return this.client;
  }
}
