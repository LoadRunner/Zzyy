<template>
  <div class="page reset-page">
    <div class="reset-box stagger">
      <p class="eyebrow">PASSWORD RECOVERY</p>
      <h1 class="display-title title">重启你的通行码</h1>
      <p class="subtitle">输入用户名和注册邮箱，设置一个新的登录密码。</p>

      <form class="form" @submit.prevent="onSubmit">
        <label>
          <span>用户名</span>
          <input v-model="username" class="input-field" type="text" required minlength="3" autocomplete="username" />
        </label>
        <label>
          <span>注册邮箱</span>
          <input v-model="email" class="input-field" type="email" required autocomplete="email" />
        </label>
        <label>
          <span>新密码</span>
          <input
            v-model="newPassword"
            class="input-field"
            type="password"
            required
            minlength="6"
            autocomplete="new-password"
          />
        </label>

        <p v-if="auth.error" class="error-msg">{{ auth.error }}</p>
        <p v-if="auth.success" class="success-msg">{{ auth.success }}</p>

        <button class="btn btn-primary full" type="submit" :disabled="auth.loading">
          {{ auth.loading ? '重置中…' : '确认重置密码' }}
        </button>
      </form>

      <p class="switch">
        想起密码了？
        <RouterLink to="/login">返回登录</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const username = ref('');
const email = ref('');
const newPassword = ref('');

async function onSubmit() {
  const ok = await auth.resetPassword(username.value, email.value, newPassword.value);
  if (ok) {
    newPassword.value = '';
  }
}
</script>

<style scoped>
.reset-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.reset-box {
  position: relative;
  width: 100%;
  max-width: 440px;
  overflow: hidden;
  background:
    linear-gradient(145deg, rgba(21, 28, 50, 0.96), rgba(8, 12, 25, 0.98)),
    radial-gradient(circle at 20% 0%, rgba(255, 190, 11, 0.2), transparent 36%);
  border: 1px solid rgba(255, 190, 11, 0.32);
  border-radius: 24px;
  padding: 2.5rem;
  box-shadow: 0 0 32px rgba(255, 190, 11, 0.14);
}

.reset-box::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent, rgba(255, 190, 11, 0.08), transparent);
  transform: translateX(-100%);
  animation: panelScan 4s ease-in-out infinite;
  pointer-events: none;
}

.eyebrow {
  color: var(--neon-amber);
  font-size: 0.72rem;
  letter-spacing: 0.24em;
  margin-bottom: 0.4rem;
  text-align: center;
}

.title {
  color: var(--neon-amber);
  font-size: 2rem;
  margin-bottom: 0.35rem;
  text-align: center;
}

.subtitle {
  color: var(--text-muted);
  margin-bottom: 2rem;
  text-align: center;
}

.form label {
  display: block;
  margin-bottom: 1.15rem;
}

.form label span {
  display: block;
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-bottom: 0.35rem;
}

.success-msg {
  color: var(--neon-cyan);
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.full {
  width: 100%;
  margin-top: 0.5rem;
}

.switch {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 1.5rem;
  text-align: center;
}

@keyframes panelScan {
  0%,
  55% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
</style>
