<template>
  <div class="page">
    <AppHeader />
    <section class="hero stagger">
      <h1 class="display-title hero-title">选择你的街机</h1>
      <p class="hero-desc">四款经典小游戏，得分自动上榜</p>
    </section>
    <div v-if="loading" class="loading">加载游戏中…</div>
    <div v-else class="grid stagger">
      <GameCard
        v-for="g in games"
        :key="g.id"
        :game="g"
        :best-score="myBest[g.id]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import GameCard from '@/components/GameCard.vue';
import { gamesApi, scoresApi, type GameMeta } from '@/api';

const games = ref<GameMeta[]>([]);
const myBest = ref<Record<string, number>>({});
const loading = ref(true);

onMounted(async () => {
  try {
    const [gRes, sRes] = await Promise.all([gamesApi.list(), scoresApi.myBest()]);
    games.value = gRes.data;
    myBest.value = sRes.data;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.hero {
  margin-bottom: 2.5rem;
}

.hero-title {
  font-size: 2.25rem;
  background: linear-gradient(90deg, var(--neon-cyan), var(--neon-magenta));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
}

.hero-desc {
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

.loading {
  color: var(--text-muted);
  text-align: center;
  padding: 3rem;
}
</style>
