<template>
  <div class="match3">
    <div class="hud">
      <span>得分 <strong>{{ score }}</strong></span>
      <span>步数 {{ movesLeft }}</span>
      <button class="btn btn-ghost" type="button" @click="init">新局</button>
    </div>
    <div class="grid">
      <button
        v-for="(gem, i) in flat"
        :key="i"
        type="button"
        class="gem"
        :class="[`c-${gem}`, { selected: selected === i }]"
        :style="{ background: colors[gem] }"
        @click="onClick(i)"
      />
    </div>
    <p v-if="ended" class="end">
      时间到！最终 {{ score }} 分
      <button class="btn btn-primary" type="button" @click="submit">提交得分</button>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const emit = defineEmits<{ gameOver: [score: number] }>();
const SIZE = 8;
const COLORS = 5;
const colors = ['#ff006e', '#00f5d4', '#ffbe0b', '#8338ec', '#3a86ff'];
const grid = ref<number[][]>([]);
const score = ref(0);
const movesLeft = ref(30);
const selected = ref<number | null>(null);
const ended = ref(false);
const submitted = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

const flat = computed(() => grid.value.flat());

function init() {
  ended.value = false;
  submitted.value = false;
  score.value = 0;
  movesLeft.value = 30;
  selected.value = null;
  do {
    grid.value = Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => Math.floor(Math.random() * COLORS)),
    );
  } while (findMatches().length);
  startTimer();
}

function startTimer() {
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    movesLeft.value--;
    if (movesLeft.value <= 0) {
      ended.value = true;
      if (timer) clearInterval(timer);
    }
  }, 3000);
}

function idxToXY(i: number) {
  return { x: i % SIZE, y: Math.floor(i / SIZE) };
}

function onClick(i: number) {
  if (ended.value || movesLeft.value <= 0) return;
  if (selected.value === null) {
    selected.value = i;
    return;
  }
  const a = idxToXY(selected.value);
  const b = idxToXY(i);
  const adj = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
  if (adj) swap(a, b);
  selected.value = null;
}

function swap(a: { x: number; y: number }, b: { x: number; y: number }) {
  const g = grid.value.map((r) => [...r]);
  const t = g[a.y][a.x];
  g[a.y][a.x] = g[b.y][b.x];
  g[b.y][b.x] = t;
  grid.value = g;
  const matches = findMatches();
  if (!matches.length) {
    const g2 = grid.value.map((r) => [...r]);
    g2[a.y][a.x] = g[b.y][b.x];
    g2[b.y][b.x] = t;
    grid.value = g2;
    return;
  }
  resolveMatches();
}

function findMatches() {
  const set = new Set<string>();
  const g = grid.value;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE - 2; x++) {
      if (g[y][x] && g[y][x] === g[y][x + 1] && g[y][x] === g[y][x + 2]) {
        set.add(`${x},${y}`); set.add(`${x+1},${y}`); set.add(`${x+2},${y}`);
      }
    }
  }
  for (let x = 0; x < SIZE; x++) {
    for (let y = 0; y < SIZE - 2; y++) {
      if (g[y][x] && g[y][x] === g[y + 1][x] && g[y][x] === g[y + 2][x]) {
        set.add(`${x},${y}`); set.add(`${x},${y+1}`); set.add(`${x},${y+2}`);
      }
    }
  }
  return [...set].map((s) => {
    const [x, y] = s.split(',').map(Number);
    return { x, y };
  });
}

function resolveMatches() {
  let total = 0;
  let matches = findMatches();
  while (matches.length) {
    total += matches.length * 10;
    const g = grid.value.map((r) => [...r]);
    for (const { x, y } of matches) g[y][x] = -1;
    for (let x = 0; x < SIZE; x++) {
      const col: number[] = [];
      for (let y = SIZE - 1; y >= 0; y--) if (g[y][x] >= 0) col.push(g[y][x]);
      for (let y = SIZE - 1; y >= 0; y--) {
        g[y][x] = col.length ? col.shift()! : Math.floor(Math.random() * COLORS);
      }
    }
    grid.value = g;
    matches = findMatches();
  }
  score.value += total;
}

function submit() {
  if (!submitted.value) {
    submitted.value = true;
    emit('gameOver', score.value);
  }
}

watch(movesLeft, (v) => {
  if (v <= 0 && !ended.value) ended.value = true;
});

onMounted(init);
onUnmounted(() => {
  if (timer) clearInterval(timer);
  if (ended.value && !submitted.value) emit('gameOver', score.value);
});
</script>

<style scoped>
.match3 { max-width: 400px; margin: 0 auto; }
.hud { display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; }
.hud strong { color: var(--neon-magenta); }
.grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
  background: #1a2038;
  padding: 8px;
  border-radius: 12px;
}
.gem {
  aspect-ratio: 1;
  border-radius: 6px;
  border: 2px solid transparent;
  transition: transform 0.15s;
}
.gem.selected { border-color: #fff; transform: scale(1.08); }
.end { text-align: center; margin-top: 1rem; }
.end .btn { margin-top: 0.5rem; }
</style>
