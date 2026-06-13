<template>
  <div class="page">
    <AppHeader />
    <section class="head stagger">
      <RouterLink to="/" class="back">← 返回大厅</RouterLink>
      <h1 class="display-title title">{{ gameName }} · 排行榜</h1>
    </section>
    <div v-if="loading" class="loading">加载中…</div>
    <table v-else class="board stagger">
      <thead>
        <tr>
          <th>排名</th>
          <th>玩家</th>
          <th>最高分</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.userId" :class="{ top3: row.rank <= 3 }">
          <td>
            <span class="rank-badge">{{ row.rank }}</span>
          </td>
          <td>{{ row.username }}</td>
          <td class="score">{{ row.score.toLocaleString() }}</td>
        </tr>
        <tr v-if="rows.length === 0">
          <td colspan="3" class="empty">暂无记录，来做第一个上榜的人吧</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import { gamesApi, scoresApi, type LeaderboardEntry } from '@/api';

const route = useRoute();
const gameId = computed(() => route.params.id as string);
const rows = ref<LeaderboardEntry[]>([]);
const gameName = ref('');
const loading = ref(true);

onMounted(async () => {
  try {
    const [gRes, lRes] = await Promise.all([
      gamesApi.get(gameId.value),
      scoresApi.leaderboard(gameId.value),
    ]);
    gameName.value = gRes.data.name;
    rows.value = lRes.data;
  } catch {
    gameName.value = gameId.value;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.title {
  font-size: 1.75rem;
  color: var(--neon-amber);
}

.board {
  width: 100%;
  border-collapse: collapse;
  background: var(--bg-panel);
  border-radius: var(--radius);
  overflow: hidden;
}

.board th,
.board td {
  padding: 1rem 1.25rem;
  text-align: left;
}

.board th {
  background: rgba(0, 245, 212, 0.08);
  color: var(--neon-cyan);
  font-weight: 500;
}

.board tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.02);
}

.top3 .rank-badge {
  background: linear-gradient(135deg, var(--neon-amber), var(--neon-magenta));
  color: var(--bg-deep);
}

.rank-badge {
  display: inline-flex;
  width: 2rem;
  height: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--bg-card);
  font-weight: 700;
}

.score {
  font-family: var(--font-display);
  font-size: 1.25rem;
  color: var(--neon-cyan);
}

.empty {
  text-align: center;
  color: var(--text-muted);
  padding: 2rem !important;
}

.loading {
  color: var(--text-muted);
  padding: 2rem;
}
</style>
