// 该文件定义了用于JWT认证的NestJS策略。

import { Injectable, UnauthorizedException } from '@nestjs/common';  // 导入必要的NestJS装饰器和异常处理
import { ConfigService } from '@nestjs/config';                      // 导入配置服务，用于读取环境变量
import { PassportStrategy } from '@nestjs/passport';                 // 导入Passport的策略基类
import { ExtractJwt, Strategy } from 'passport-jwt';                 // 导入JWT提取方法和策略
import { UsersService } from '../users/users.service';               // 导入用户服务，用于查询用户

// 定义JWT payload的类型，包含用户id(sub)和用户名
export type JwtPayload = { sub: string; username: string };

// 声明JWT策略，将其注册为提供者
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,        // 注入配置服务
    private users: UsersService,  // 注入用户服务
  ) {
    // 配置JWT策略
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // 指定JWT从Authorization头中的Bearer token提取
      ignoreExpiration: false,                                 // 不忽略过期，过期自动失效
      secretOrKey: config.get<string>('JWT_SECRET') || 'dev-secret', // JWT签名密钥，优先读取配置，否则使用默认值
    });
  }

  // 校验函数，每当JWT被验证时触发
  async validate(payload: JwtPayload) {
    // 通过payload中的sub字段查找用户
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException(); // 找不到用户则抛出401异常
    return user; // 返回用户对象，附加到请求对象上
  }
}
