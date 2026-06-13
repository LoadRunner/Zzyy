/**
 * 该文件定义了 ScoresController，用于管理与分数（成绩）相关的请求接口。
 * 它通过 RESTful API 提供分数提交、排行榜查询以及用户个人最佳成绩的查询功能。
 * 控制器依赖 ScoresService 处理核心业务逻辑，并通过 JwtAuthGuard 实现身份验证保护相关接口。
 */

import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitScoreDto } from './dto/submit-score.dto';
import { ScoresService } from './scores.service';

@Controller('scores')
export class ScoresController {
  constructor(private scores: ScoresService) {}

  /**
   * [POST] /scores
   * 受 JWT 保护，用于用户提交游戏分数。
   * 请求体应包含 dto: SubmitScoreDto，其中包括 gameId 和 score。
   * 用户信息从 JWT 提取，业务逻辑代理给 scores.submit。
   */
  @UseGuards(JwtAuthGuard)
  @Post()
  submit(@Req() req: { user: { id: string } }, @Body() dto: SubmitScoreDto) {
    return this.scores.submit(req.user.id, dto.gameId, dto.score);
  }

  /**
   * [GET] /scores/leaderboard/:gameId
   * 查询指定游戏的排行榜（前 50）。
   * 不需要身份认证。
   * 参数 gameId 指定查询排行榜的游戏。
   */
  @Get('leaderboard/:gameId')
  leaderboard(@Param('gameId') gameId: string) {
    return this.scores.leaderboard(gameId);
  }

  /**
   * [GET] /scores/me
   * 受 JWT 保护，获取当前用户在所有游戏中的最佳成绩。
   * 用户信息从 JWT 提取。
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  myScores(@Req() req: { user: { id: string } }) {
    return this.scores.myBestScores(req.user.id);
  }
}
