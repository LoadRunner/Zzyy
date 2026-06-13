<template>
  <div class="memory">
    <div class="hud">
      <span>步数 {{ moves }}</span>
      <span>得分 <strong>{{ displayScore }}</strong></span>
      <button class="btn btn-ghost" type="button" @click="init">新局</button>
    </div>
    <div class="grid">
      <button
        v-for="(card, i) in cards"
        :key="i"
        type="button"
        class="card"
        :class="{ flipped: card.flipped || card.matched, matched: card.matched }"
        :disabled="card.matched || busy"
        @click="flip(i)"
      >
        <span class="back" />
        <span class="front">{{ card.matched || card.flipped ? card.value : '' }}</span>
      </button>
    </div>
    <p v-if="done" class="end">
      全部配对！得分 {{ finalScore }}
      <button class="btn btn-primary" type="button" @click="submit">提交得分</button>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const emit = defineEmits<{ gameOver: [score: number] }>();

const symbols = ['🌟', '🎮', '🎯', '🔮', '⚡', '🎲', '🚀', '🎪'];
interface Card { value: string; flipped: boolean; matched: boolean }

const cards = ref<Card[]>([]);
const moves = ref(0);
const first = ref<number | null>(null);
const busy = ref(false);
const done = ref(false);
const submitted = ref(false);

const finalScore = computed(() => Math.max(0, 1000 - moves.value * 15));
const displayScore = computed(() => (done.value ? finalScore.value : '—'));

function init() {
  const pairs = [...symbols, ...symbols]
    .sort(() => Math.random() - 0.5)
    .map((value) => ({ value, flipped: false, matched: false }));
  cards.value = pairs;
  moves.value = 0;
  first.value = null;
  busy.value = false;
  done.value = false;
  submitted.value = false;
}

function flip(i: number) {
  const c = cards.value[i];
  if (c.flipped || c.matched || busy.value) return;
  c.flipped = true;
  if (first.value === null) {
    first.value = i;
    return;
  }
  moves.value++;
  busy.value = true;
  const a = first.value;
  first.value = null;
  setTimeout(() => {
    if (cards.value[a].value === cards.value[i].value) {
      cards.value[a].matched = true;
      cards.value[i].matched = true;
      if (cards.value.every((x) => x.matched)) done.value = true;
    } else {
      cards.value[a].flipped = false;
      cards.value[i].flipped = false;
    }
    busy.value = false;
  }, 600);
}

function submit() {
  if (!submitted.value) {
    submitted.value = true;
    emit('gameOver', finalScore.value);
  }
}

init();
</script>

<style scoped>
.memory { max-width: 420px; margin: 0 auto; }
.hud { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.hud strong { color: var(--neon-violet); }
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.card {
  aspect-ratio: 1;
  position: relative;
  perspective: 400px;
  background: transparent;
  border: none;
  padding: 0;
}
.card .back,
.card .front {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-size: 1.75rem;
  backface-visibility: hidden;
  transition: transform 0.35s;
}
.card .back {
  background: linear-gradient(135deg, var(--neon-violet), #5a189a);
  transform: rotateY(0);
}
.card .front {
  background: var(--bg-card);
  border: 1px solid var(--border-glow);
  transform: rotateY(180deg);
}
.card.flipped .back { transform: rotateY(180deg); }
.card.flipped .front { transform: rotateY(0); }
.card.matched .front { opacity: 0.6; }
.end { text-align: center; margin-top: 1rem; }
</style>
