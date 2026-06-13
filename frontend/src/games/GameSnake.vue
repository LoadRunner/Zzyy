<template>
  <div class="snake">
    <div class="hud">
      <span>得分 <strong>{{ score }}</strong></span>
      <button class="btn btn-ghost" type="button" @click="start">重新开始</button>
    </div>
    <canvas ref="canvasEl" class="canvas" width="400" height="400" />
    <p v-if="over" class="end">
      撞车了！得分 {{ score }}
      <button class="btn btn-primary" type="button" @click="submit">提交得分</button>
    </p>
    <p class="hint">方向键控制</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const emit = defineEmits<{ gameOver: [score: number] }>();

const CELL = 20;
const COLS = 20;
const ROWS = 20;
const canvasEl = ref<HTMLCanvasElement | null>(null);
const score = ref(0);
const over = ref(false);
const submitted = ref(false);

type Point = { x: number; y: number };
let snake: Point[] = [{ x: 10, y: 10 }];
let dir: Point = { x: 1, y: 0 };
let food: Point = { x: 15, y: 10 };
let loopId: number | null = null;
let keyHandler: ((e: KeyboardEvent) => void) | null = null;

function randFood() {
  food = {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  };
}

function draw() {
  const canvas = canvasEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#0f1424';
  ctx.fillRect(0, 0, 400, 400);
  ctx.fillStyle = '#00f5d4';
  for (const s of snake) {
    ctx.fillRect(s.x * CELL, s.y * CELL, CELL - 1, CELL - 1);
  }
  ctx.fillStyle = '#ff006e';
  ctx.fillRect(food.x * CELL, food.y * CELL, CELL - 1, CELL - 1);
}

function tick() {
  if (over.value) return;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    over.value = true;
    return;
  }
  if (snake.some((s) => s.x === head.x && s.y === head.y)) {
    over.value = true;
    return;
  }
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score.value += 10;
    randFood();
  } else {
    snake.pop();
  }
  draw();
}

function start() {
  snake = [{ x: 10, y: 10 }];
  dir = { x: 1, y: 0 };
  score.value = 0;
  over.value = false;
  submitted.value = false;
  randFood();
  if (loopId) cancelAnimationFrame(loopId);
  let last = 0;
  const step = (t: number) => {
    if (t - last > 120) {
      tick();
      last = t;
    }
    loopId = requestAnimationFrame(step);
  };
  loopId = requestAnimationFrame(step);
  draw();
}

function onKey(e: KeyboardEvent) {
  const map: Record<string, Point> = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  };
  const d = map[e.key];
  if (d && !(d.x === -dir.x && d.y === -dir.y)) {
    e.preventDefault();
    dir = d;
  }
}

function submit() {
  if (!submitted.value) {
    submitted.value = true;
    emit('gameOver', score.value);
  }
}

onMounted(() => {
  keyHandler = onKey;
  window.addEventListener('keydown', keyHandler);
  start();
});

onUnmounted(() => {
  if (loopId) cancelAnimationFrame(loopId);
  if (keyHandler) window.removeEventListener('keydown', keyHandler);
  if (over.value && !submitted.value) emit('gameOver', score.value);
});
</script>

<style scoped>
.snake { max-width: 420px; margin: 0 auto; text-align: center; }
.hud { display: flex; justify-content: space-between; margin-bottom: 1rem; }
.hud strong { color: var(--neon-cyan); }
.canvas {
  border: 2px solid var(--border-glow);
  border-radius: 8px;
  display: block;
  margin: 0 auto;
}
.end { margin-top: 1rem; }
.hint { color: var(--text-muted); font-size: 0.8rem; margin-top: 0.5rem; }
</style>
