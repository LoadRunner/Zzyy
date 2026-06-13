// 解析代码

// 引入所需的 NestJS 组件和相关依赖
import { Module } from '@nestjs/common'; // 模块装饰器
import { ConfigModule, ConfigService } from '@nestjs/config'; // 用于配置管理
import { JwtModule } from '@nestjs/jwt'; // 用于 JWT 令牌处理
import { PassportModule } from '@nestjs/passport'; // 用于认证中间件
import { UsersModule } from '../users/users.module'; // 用户模块
import { AuthController } from './auth.controller'; // 认证控制器
import { AuthService } from './auth.service'; // 认证服务
import { JwtStrategy } from './jwt.strategy'; // JWT 策略

// 定义认证模块
@Module({
  imports: [
    // 引入用户模块，实现用户相关操作
    UsersModule,
    // 注册 Passport 模块，默认策略为 'jwt'
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // 使用异步注册方式引入 JWT 模块，便于获取动态配置
    JwtModule.registerAsync({
      imports: [ConfigModule], // 引入配置模块
      inject: [ConfigService], // 注入配置服务
      useFactory: (config: ConfigService) => ({
        // 从配置服务获取 JWT 密钥，如无则使用 'dev-secret'
        secret: config.get<string>('JWT_SECRET') || 'dev-secret',
        // 设置 JWT 的过期时长，默认为 '7d'
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
    }),
  ],
  // 注册控制器
  controllers: [AuthController],
  // 注册服务和策略
  providers: [AuthService, JwtStrategy],
  // 导出 AuthService，供其他模块使用
  exports: [AuthService],
})
export class AuthModule {} // 导出认证模块
