<template>
  <div class="game-2048">
    <div class="hud">
      <span>得分 <strong>{{ score }}</strong></span>
      <button class="btn btn-ghost" type="button" @click="restart">重新开始</button>
    </div>
    <div class="board" tabindex="0" @keydown="onKey">
      <div v-for="(row, y) in grid" :key="y" class="row">
        <div
          v-for="(cell, x) in row"
          :key="x"
          class="cell"
          :class="cell ? `v-${cell}` : 'empty'"
        >
          {{ cell || '' }}
        </div>
      </div>
    </div>
    <p v-if="over" class="overlay">
      {{ won ? '你合成了 2048！' : '游戏结束' }} — 最终 {{ score }} 分
      <button class="btn btn-primary" type="button" @click="finish">提交得分</button>
    </p>
    <p class="hint">方向键或 WASD 移动</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const emit = defineEmits<{ gameOver: [score: number] }>();

const SIZE = 4;
const grid = ref<number[][]>(emptyGrid());
const score = ref(0);
const over = ref(false);
const won = ref(false);
const submitted = ref(false);

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function restart() {
  grid.value = emptyGrid();
  score.value = 0;
  over.value = false;
  won.value = false;
  submitted.value = false;
  spawn();
  spawn();
}

function spawn() {
  const empty: [number, number][] = [];
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++)
      if (!grid.value[y][x]) empty.push([y, x]);
  if (!empty.length) return;
  const [y, x] = empty[Math.floor(Math.random() * empty.length)];
  grid.value[y][x] = Math.random() < 0.9 ? 2 : 4;
}

function slide(line: number[]) {
  const filtered = line.filter((n) => n);
  const merged: number[] = [];
  let i = 0;
  while (i < filtered.length) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      const v = filtered[i] * 2;
      merged.push(v);
      score.value += v;
      if (v >= 2048) won.value = true;
      i += 2;
    } else {
      merged.push(filtered[i]);
      i++;
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return merged;
}

function move(dir: 'up' | 'down' | 'left' | 'right') {
  if (over.value) return;
  const prev = JSON.stringify(grid.value);
  const g = grid.value.map((r) => [...r]);

  if (dir === 'left') {
    for (let y = 0; y < SIZE; y++) g[y] = slide(g[y]);
  } else if (dir === 'right') {
    for (let y = 0; y < SIZE; y++) g[y] = slide([...g[y]].reverse()).reverse();
  } else if (dir === 'up') {
    for (let x = 0; x < SIZE; x++) {
      const col = slide(g.map((r) => r[x]));
      for (let y = 0; y < SIZE; y++) g[y][x] = col[y];
    }
  } else {
    for (let x = 0; x < SIZE; x++) {
      const col = slide(g.map((r) => r[x]).reverse()).reverse();
      for (let y = 0; y < SIZE; y++) g[y][x] = col[y];
    }
  }

  if (JSON.stringify(g) !== prev) {
    grid.value = g;
    spawn();
    if (!canMove()) over.value = true;
  }
}

function canMove() {
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const v = grid.value[y][x];
      if (!v) return true;
      if (x < SIZE - 1 && grid.value[y][x + 1] === v) return true;
      if (y < SIZE - 1 && grid.value[y + 1][x] === v) return true;
    }
  return false;
}

function onKey(e: KeyboardEvent) {
  const map: Record<string, 'up' | 'down' | 'left' | 'right'> = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
  };
  const d = map[e.key];
  if (d) {
    e.preventDefault();
    move(d);
  }
}

function finish() {
  if (!submitted.value) {
    submitted.value = true;
    emit('gameOver', score.value);
  }
}

onMounted(() => restart());
onUnmounted(() => {
  if (over.value && !submitted.value) emit('gameOver', score.value);
});
</script>

<style scoped>
.game-2048 { max-width: 360px; margin: 0 auto; }
.hud { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.hud strong { color: var(--neon-amber); font-size: 1.25rem; }
.board {
  background: #1a2038;
  border-radius: 12px;
  padding: 8px;
  outline: none;
}
.row { display: flex; gap: 8px; margin-bottom: 8px; }
.row:last-child { margin-bottom: 0; }
.cell {
  width: 72px; height: 72px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 8px;
  font-weight: 700;
  font-size: 1.25rem;
  background: #252d4a;
}
.cell.empty { background: #1e2640; }
.v-2 { background: #eee4da; color: #776e65; }
.v-4 { background: #ede0c8; color: #776e65; }
.v-8 { background: #f2b179; color: #f9f6f2; }
.v-16 { background: #f59563; color: #f9f6f2; }
.v-32 { background: #f67c5f; color: #f9f6f2; }
.v-64 { background: #f65e3b; color: #f9f6f2; }
.v-128, .v-256, .v-512 { background: #edcf72; color: #f9f6f2; font-size: 1rem; }
.v-1024, .v-2048 { background: #edc850; color: #f9f6f2; font-size: 0.85rem; }
.overlay {
  margin-top: 1rem;
  text-align: center;
  padding: 1rem;
  background: rgba(0,0,0,0.6);
  border-radius: 12px;
}
.overlay .btn { margin-top: 0.75rem; }
.hint { text-align: center; color: var(--text-muted); font-size: 0.8rem; margin-top: 0.75rem; }
</style>
