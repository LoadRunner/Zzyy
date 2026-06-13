<template>
  <article class="card" :style="{ '--accent': game.color }">
    <div class="icon">{{ game.icon }}</div>
    <h2 class="name display-title">{{ game.name }}</h2>
    <p class="desc">{{ game.description }}</p>
    <p v-if="bestScore != null" class="best">我的最高：{{ bestScore }}</p>
    <div class="actions">
      <RouterLink :to="{ name: 'game', params: { id: game.id } }" class="btn btn-primary">开始游戏</RouterLink>
      <RouterLink :to="{ name: 'leaderboard', params: { id: game.id } }" class="btn btn-ghost">排行榜</RouterLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { GameMeta } from '@/api';

defineProps<{
  game: GameMeta;
  bestScore?: number;
}>();
</script>

<style scoped>
.card {
  background: var(--bg-card);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 1.5rem;
  position: relative;
  overflow: hidden;
  transition: transform 0.25s, box-shadow 0.25s;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--accent);
  box-shadow: 0 0 16px var(--accent);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
}

.icon {
  font-size: 2.5rem;
  color: var(--accent);
  margin-bottom: 0.5rem;
}

.name {
  font-size: 1.5rem;
  margin-bottom: 0.35rem;
}

.desc {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}

.best {
  font-size: 0.85rem;
  color: var(--neon-amber);
  margin-bottom: 1rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.actions .btn {
  flex: 1;
  min-width: 100px;
  text-decoration: none;
}
</style>
