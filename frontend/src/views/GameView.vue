<template>
  <div class="page game-page">
    <AppHeader />
    <div class="game-head">
      <RouterLink to="/" class="back">← 大厅</RouterLink>
      <h1 v-if="meta" class="display-title">{{ meta.name }}</h1>
      <RouterLink
        v-if="meta"
        :to="{ name: 'leaderboard', params: { id: meta.id } }"
        class="rank-link"
      >排行榜</RouterLink>
    </div>
    <component
      :is="gameComponent"
      v-if="gameComponent"
      @game-over="onGameOver"
    />
    <p v-else class="loading">未知游戏</p>
    <div v-if="lastScore != null" class="toast">
      本局得分 {{ lastScore }}，已提交排行榜
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, type Component } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import { gamesApi, scoresApi, type GameMeta } from '@/api';
import Game2048 from '@/games/Game2048.vue';
import GameMatch3 from '@/games/GameMatch3.vue';
import GameSnake from '@/games/GameSnake.vue';
import GameMemory from '@/games/GameMemory.vue';

const route = useRoute();
const meta = ref<GameMeta | null>(null);
const lastScore = ref<number | null>(null);

const gameMap: Record<string, Component> = {
  '2048': Game2048,
  match3: GameMatch3,
  snake: GameSnake,
  memory: GameMemory,
};

const gameComponent = computed(() => gameMap[route.params.id as string] ?? null);

onMounted(async () => {
  try {
    const { data } = await gamesApi.get(route.params.id as string);
    meta.value = data;
  } catch {
    meta.value = null;
  }
});

async function onGameOver(score: number) {
  lastScore.value = score;
  try {
    await scoresApi.submit(route.params.id as string, score);
  } catch {
    lastScore.value = null;
  }
  setTimeout(() => {
    lastScore.value = null;
  }, 4000);
}
</script>

<style scoped>
.game-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.game-head h1 {
  flex: 1;
  font-size: 1.5rem;
}

.back,
.rank-link {
  font-size: 0.9rem;
}

.toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-card);
  border: 1px solid var(--neon-cyan);
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  box-shadow: var(--shadow-neon);
  animation: fadeUp 0.4s ease;
  z-index: 100;
}

.loading {
  color: var(--text-muted);
}
</style>
