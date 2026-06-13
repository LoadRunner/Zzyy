// 1. 导入所需的模块：ValidationPipe（用于全局验证）、NestFactory（以创建Nest应用）、AppModule（应用程序的主模块）。
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// 2. bootstrap 函数负责启动应用
async function bootstrap() {
  // 创建一个 Nest 应用实例，基于 AppModule。
  const app = await NestFactory.create(AppModule);
  
  // 3. 使用全局管道做请求DTO校验：
  //    - whitelist: 仅保留在DTO中定义的属性，剔除多余属性
  //    - transform: 自动类型转换
  //    - forbidNonWhitelisted: 对多余属性直接抛出错误
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );

  // 4. 设置全局路由前缀 'api'，即所有路由以 /api 开头
  app.setGlobalPrefix('api');

  // 5. 跨域资源共享配置（CORS），允许来自指定源（默认 http://localhost:5173）、允许带凭证
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  });

  // 6. 指定应用监听的端口，优先采用环境变量 PORT，否则为 3000
  const port = process.env.PORT || 3000;
  await app.listen(port);

  // 7. 控制台输出 API 运行地址
  console.log(`API running at http://localhost:${port}/api`);
}

// 8. 调用 bootstrap 启动应用
bootstrap();
