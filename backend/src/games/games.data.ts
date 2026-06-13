export interface GameMeta {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const GAMES: GameMeta[] = [
  {
    id: '2048',
    name: '2048',
    description: '合并数字方块，挑战更高分值',
    icon: '⊞',
    color: '#edc22e',
  },
  {
    id: 'match3',
    name: '消消乐',
    description: '交换宝石，三连消除得分',
    icon: '◆',
    color: '#ff006e',
  },
  {
    id: 'snake',
    name: '贪吃蛇',
    description: '操控小蛇吞食，越长越高分',
    icon: '◎',
    color: '#00f5d4',
  },
  {
    id: 'memory',
    name: '记忆翻牌',
    description: '配对全部卡牌，步数越少分越高',
    icon: '▣',
    color: '#8338ec',
  },
];

export function getGameById(id: string): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}
