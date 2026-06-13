<template>
  <div class="page auth-page">
    <div class="auth-box stagger">
      <h1 class="display-title title">登录街机乐园</h1>
      <p class="subtitle">继续你的高分挑战</p>
      <form class="form" @submit.prevent="onSubmit">
        <label>
          <span>用户名</span>
          <input v-model="username" class="input-field" type="text" required autocomplete="username" />
        </label>
        <label>
          <span>密码</span>
          <input v-model="password" class="input-field" type="password" required autocomplete="current-password" />
        </label>
        <div class="form-tools">
          <RouterLink to="/forgot-password">忘记密码？</RouterLink>
        </div>
        <p v-if="auth.error" class="error-msg">{{ auth.error }}</p>
        <button class="btn btn-primary full" type="submit" :disabled="auth.loading">
          {{ auth.loading ? '登录中…' : '进入大厅' }}
        </button>
      </form>
      <p class="switch">
        还没有账号？
        <RouterLink to="/register">立即注册</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const username = ref('');
const password = ref('');

async function onSubmit() {
  const ok = await auth.login(username.value, password.value);
  if (ok) {
    const redirect = (route.query.redirect as string) || '/';
    router.push(redirect);
  }
}
</script>

<style scoped>
.auth-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.auth-box {
  width: 100%;
  max-width: 400px;
  background: var(--bg-panel);
  border: 1px solid var(--border-glow);
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: var(--shadow-neon);
}

.title {
  font-size: 2rem;
  text-align: center;
  color: var(--neon-cyan);
  margin-bottom: 0.25rem;
}

.subtitle {
  text-align: center;
  color: var(--text-muted);
  margin-bottom: 2rem;
}

.form label {
  display: block;
  margin-bottom: 1.25rem;
}

.form label span {
  display: block;
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.form-tools {
  display: flex;
  justify-content: flex-end;
  margin: -0.5rem 0 1rem;
  font-size: 0.85rem;
}

.full {
  width: 100%;
  margin-top: 0.5rem;
}

.switch {
  text-align: center;
  margin-top: 1.5rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}
</style>
