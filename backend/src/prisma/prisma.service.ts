// 这是一个基于 NestJS 框架和 Prisma 的服务类，实现了模块初始化和销毁时的数据库连接管理。

import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'; // 从 nestjs/common 包中导入 Injectable 装饰器以及生命周期接口
import { PrismaClient } from '@prisma/client'; // 导入 Prisma 客户端类

@Injectable() // 将 PrismaService 声明为可注入的服务
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  // 实现 OnModuleInit 接口的方法，在 NestJS 启动模块时自动调用
  async onModuleInit() {
    await this.$connect(); // 连接到数据库
  }

  // 实现 OnModuleDestroy 接口的方法，在 NestJS 销毁模块时自动调用
  async onModuleDestroy() {
    await this.$disconnect(); // 断开数据库连接
  }
}
