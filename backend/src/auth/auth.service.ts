// 解析代码

// 引入必要的依赖
import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'; // NestJS 的核心装饰器与异常处理
import { JwtService } from '@nestjs/jwt'; // JWT 服务用于生成 Token
import { RegisterDto } from './dto/register.dto'; // 用户注册 DTO
import { ResetPasswordDto } from './dto/reset-password.dto'; // 重置密码 DTO
import { UsersService } from '../users/users.service'; // 用户服务，处理相关用户操作

@Injectable()
export class AuthService {
  // 构造函数注入 UsersService 和 JwtService
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  // 用户注册方法，接收注册 DTO，创建新用户并生成 token
  async register(dto: RegisterDto) {
    // 创建用户，返回新用户对象
    const user = await this.users.create(dto.username, dto.email, dto.password);
    // 生成 JWT token，包含用户 id 和用户名
    const token = this.signToken(user.id, user.username);
    // 返回 token 和用户对象
    return { accessToken: token, user };
  }

  // 用户登录方法，根据用户名和密码进行身份验证
  async login(username: string, password: string) {
    // 查找用户记录
    const record = await this.users.findByUsername(username);
    // 如果用户不存在，抛出未授权异常
    if (!record) throw new UnauthorizedException('用户名或密码错误');
    // 验证密码
    const ok = await this.users.validatePassword(password, record.password);
    // 密码错误则抛出异常
    if (!ok) throw new UnauthorizedException('用户名或密码错误');
    // 获取完整用户信息
    const user = await this.users.findById(record.id);
    // 生成 JWT token
    const token = this.signToken(record.id, record.username);
    // 返回 token 和用户信息
    return { accessToken: token, user };
  }

  // 重置密码方法，适用于本地开发阶段的用户名 + 邮箱身份确认
  resetPassword(dto: ResetPasswordDto) {
    if (process.env.ALLOW_PASSWORD_RESET !== 'true') {
      throw new ForbiddenException('密码重置功能暂未开放');
    }

    return this.users.resetPassword(dto.username, dto.email, dto.newPassword);
  }

  // 签发 JWT Token 的辅助方法
  private signToken(sub: string, username: string) {
    // payload 包含用户 id (sub) 和用户名
    return this.jwt.sign({ sub, username });
  }
}
