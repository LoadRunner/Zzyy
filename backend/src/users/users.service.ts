/**
 * 用户服务（UsersService），负责处理所有与用户相关的业务逻辑，包括用户的查找、创建以及密码校验。
 */
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  /**
   * 构造函数，注入 PrismaService 以用于数据库操作。
   * @param prisma PrismaService 实例
   */
  constructor(private prisma: PrismaService) {}

  /**
   * 通过用户名查找用户
   * @param username 用户名
   * @returns 用户信息对象或 null
   */
  async findByUsername(username: string) {
    // 调用 Prisma 的 findUnique 方法，通过用户名查找唯一用户
    return this.prisma.user.findUnique({ where: { username } });
  }

  /**
   * 通过邮箱查找用户
   * @param email 邮箱
   * @returns 用户信息对象或 null
   */
  async findByEmail(email: string) {
    // 调用 Prisma 的 findUnique 方法，通过邮箱查找唯一用户
    return this.prisma.user.findUnique({ where: { email } });
  }

  /**
   * 通过用户 ID 查找用户，并只返回部分字段
   * @param id 用户ID
   * @returns 只包含部分字段的用户信息或 null
   */
  async findById(id: string) {
    // 只返回 id、username、email 和 createdAt 字段，避免暴露敏感信息
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, email: true, createdAt: true },
    });
  }

  /**
   * 创建新用户前，需确保用户名和邮箱未被占用。密码会加密存储。
   * @param username 用户名
   * @param email 邮箱
   * @param password 明文密码
   * @returns 创建成功的用户的基础信息（不包含密码）
   * @throws ConflictException 如果用户名或邮箱已被注册
   */
  async create(username: string, email: string, password: string) {
    // 首先查找是否已经存在同名或同邮箱用户
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });
    if (existing) {
      if (existing.username === username) {
        throw new ConflictException('用户名已存在');
      }
      throw new ConflictException('邮箱已被注册');
    }
    // 对明文密码进行加密
    const hash = await bcrypt.hash(password, 10);
    // 创建新用户，返回不含密码的基本信息
    return this.prisma.user.create({
      data: { username, email, password: hash },
      select: { id: true, username: true, email: true, createdAt: true },
    });
  }

  /**
   * 校验明文密码与加密后的哈希是否匹配
   * @param plain 明文密码
   * @param hash 数据库存储的加密哈希
   * @returns 匹配返回 true，否则返回 false
   */
  async validatePassword(plain: string, hash: string) {
    // bcrypt.compare 用于判断明文密码与哈希是否一致
    return bcrypt.compare(plain, hash);
  }

  /**
   * 使用用户名和邮箱确认用户身份后，重置密码。
   * @param username 用户名
   * @param email 注册邮箱
   * @param newPassword 新明文密码
   * @throws NotFoundException 如果用户名与邮箱不匹配
   */
  async resetPassword(username: string, email: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: { username, email },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('用户名与邮箱不匹配');
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hash },
    });

    return { message: '密码已重置，请使用新密码登录' };
  }
}
