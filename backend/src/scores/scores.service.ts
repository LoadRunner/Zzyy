/**
 * ScoresService 提供以下功能：
 * 1. 提交分数（submit）
 * 2. 查询排行榜（leaderboard）
 * 3. 查询用户每个游戏的最佳分数（myBestScores）
 * 并通过 Redis 做排行榜缓存，提升性能。
 */

import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { getGameById } from '../games/games.data';

// 排行榜缓存过期时间（秒）
const LEADERBOARD_CACHE_TTL = 60;
// 排行榜最多显示人数
const LEADERBOARD_LIMIT = 50;

@Injectable()
export class ScoresService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  /**
   * 提交分数
   * @param userId 用户 ID
   * @param gameId 游戏 ID
   * @param score 分数
   */
  async submit(userId: string, gameId: string, score: number) {
    // 检查游戏 ID 是否存在
    if (!getGameById(gameId)) {
      throw new BadRequestException('无效的游戏 ID');
    }
    // 保存分数到数据库
    const record = await this.prisma.score.create({
      data: { userId, gameId, score },
    });
    // 清理该游戏在 Redis 的缓存，确保排行榜数据刷新
    await this.redis.del(this.cacheKey(gameId));
    return record;
  }

  /**
   * 查询排行榜
   * 先查 Redis 缓存，缓存没有则查数据库，并刷新缓存
   * 排行榜只保留每个玩家的最好成绩
   * @param gameId 游戏 ID
   */
  async leaderboard(gameId: string) {
    // 检查游戏 ID 是否存在
    if (!getGameById(gameId)) {
      throw new BadRequestException('无效的游戏 ID');
    }
    const cacheKey = this.cacheKey(gameId);

    // 尝试从 Redis 获得排行榜
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    // 查询数据库，按照分数降序、时间升序，取前200条（用于筛出所有玩家的最高分）
    const rows = await this.prisma.score.findMany({
      where: { gameId },
      orderBy: [{ score: 'desc' }, { createdAt: 'asc' }],
      take: 200,
      include: { user: { select: { id: true, username: true } } },
    });

    // 只取每个用户的最好一条
    const bestByUser = new Map<string, (typeof rows)[0]>();
    for (const row of rows) {
      // 已经有该用户则跳过
      if (!bestByUser.has(row.userId)) bestByUser.set(row.userId, row);
    }

    // 排序，保留前 LEADERBOARD_LIMIT 条
    const ranked = [...bestByUser.values()]
      .sort((a, b) => b.score - a.score || a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, LEADERBOARD_LIMIT)
      .map((row, index) => ({
        rank: index + 1,
        username: row.user.username,
        userId: row.userId,
        score: row.score,
        playedAt: row.createdAt,
      }));

    // 写入 Redis 缓存
    await this.redis.setex(cacheKey, LEADERBOARD_CACHE_TTL, JSON.stringify(ranked));
    return ranked;
  }

  /**
   * 查询用户每个游戏的最佳分数
   * @param userId 用户 ID
   * @returns { [gameId]: score }
   */
  async myBestScores(userId: string) {
    // 查出该用户的所有分数，按分数降序
    const scores = await this.prisma.score.findMany({
      where: { userId },
      orderBy: { score: 'desc' },
    });
    // 为每个 gameId 只保留第一次出现的（最高分）
    const map = new Map<string, number>();
    for (const s of scores) {
      if (!map.has(s.gameId)) map.set(s.gameId, s.score);
    }
    return Object.fromEntries(map);
  }

  /**
   * 生成 Redis 排行榜缓存 key
   */
  private cacheKey(gameId: string) {
    return `leaderboard:${gameId}`;
  }
}
