<template>
  <header class="header">
    <RouterLink to="/" class="logo display-title">街机乐园</RouterLink>
    <nav class="nav">
      <span v-if="auth.user" class="user-tag">{{ auth.user.username }}</span>
      <button v-if="auth.isLoggedIn" class="btn btn-ghost" type="button" @click="onLogout">退出</button>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

function onLogout() {
  auth.logout();
  router.push({ name: 'login' });
}
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 245, 212, 0.12);
}

.logo {
  font-size: 1.75rem;
  color: var(--neon-cyan);
  text-decoration: none;
  text-shadow: 0 0 20px rgba(0, 245, 212, 0.5);
}

.logo:hover {
  text-decoration: none;
}

.nav {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-tag {
  color: var(--text-muted);
  font-size: 0.9rem;
}
</style>
