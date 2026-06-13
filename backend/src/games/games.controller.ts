import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { GAMES, getGameById } from './games.data';

@Controller('games')
export class GamesController {
  @Get()
  list() {
    return GAMES;
  }

  @Get(':id')
  one(@Param('id') id: string) {
    const game = getGameById(id);
    if (!game) throw new NotFoundException('游戏不存在');
    return game;
  }
}
