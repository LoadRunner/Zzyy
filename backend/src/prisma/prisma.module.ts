// 1. 导入所需的装饰器和服务：Global（声明为全局模块）、Module（模块装饰器）、PrismaService（封装数据库操作的服务）。
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// 2. 使用 @Global() 装饰器将该模块声明为全局模块，整个应用中只会实例化一次，所有模块均可直接注入 PrismaService。
@Global()
// 3. 使用 @Module 装饰器声明模块的元数据：
//    - providers: 注入 PrismaService，注册为提供者
//    - exports: 导出 PrismaService，允许其他模块使用
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
// 4. 定义并导出 PrismaModule 类，代表数据库服务模块。
export class PrismaModule {}
