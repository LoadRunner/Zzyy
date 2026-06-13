// 这是一个基于 NestJS 框架封装的 Redis 服务类，实现了对 ioredis 客户端的简单管理与常用操作。
import { Injectable, OnModuleDestroy } from '@nestjs/common';
// 引入 ioredis 客户端库
import Redis from 'ioredis';

@Injectable() // 将 RedisService 声明为可注入的服务
export class RedisService implements OnModuleDestroy {
  // Redis 客户端实例，私有属性，初始为 null，表示还未连接
  private client: Redis | null = null;

  // 获取 Redis 客户端实例，若未初始化则进行新建连接
  getClient(): Redis {
    if (!this.client) {
      // 从环境变量获取 Redis 连接地址，默认本地
      this.client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    }
    return this.client;
  }

  // 异步获取字符串类型 key 对应的值，若不存在则返回 null
  async get(key: string): Promise<string | null> {
    return this.getClient().get(key);
  }

  // 异步设置带过期时间的 key-value
  async setex(key: string, seconds: number, value: string): Promise<void> {
    await this.getClient().setex(key, seconds, value);
  }

  // 异步删除指定 key
  async del(key: string): Promise<void> {
    await this.getClient().del(key);
  }

  // 实现 OnModuleDestroy 钩子，在模块销毁时断开 Redis 连接
  onModuleDestroy() {
    this.client?.disconnect();
  }
}
