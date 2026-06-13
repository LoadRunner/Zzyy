<template>
  <div class="page auth-page">
    <div class="auth-box stagger">
      <h1 class="display-title title">创建玩家档案</h1>
      <p class="subtitle">注册后即可挑战排行榜</p>
      <form class="form" @submit.prevent="onSubmit">
        <label>
          <span>用户名</span>
          <input v-model="username" class="input-field" type="text" required minlength="3" />
        </label>
        <label>
          <span>邮箱</span>
          <input v-model="email" class="input-field" type="email" required />
        </label>
        <label>
          <span>密码</span>
          <input v-model="password" class="input-field" type="password" required minlength="6" />
        </label>
        <p v-if="auth.error" class="error-msg">{{ auth.error }}</p>
        <button class="btn btn-primary full" type="submit" :disabled="auth.loading">
          {{ auth.loading ? '注册中…' : '加入乐园' }}
        </button>
      </form>
      <p class="switch">
        已有账号？
        <RouterLink to="/login">去登录</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const username = ref('');
const email = ref('');
const password = ref('');

async function onSubmit() {
  const ok = await auth.register(username.value, email.value, password.value);
  if (ok) router.push('/');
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
  border: 1px solid rgba(255, 0, 110, 0.3);
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 0 24px rgba(255, 0, 110, 0.15);
}

.title {
  font-size: 2rem;
  text-align: center;
  color: var(--neon-magenta);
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
