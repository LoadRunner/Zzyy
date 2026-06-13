import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, type User } from '@/api';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));
  const user = ref<User | null>(null);
  const loading = ref(false);
  const error = ref('');
  const success = ref('');

  const isLoggedIn = computed(() => !!token.value);

  function setSession(accessToken: string, u: User) {
    token.value = accessToken;
    user.value = u;
    localStorage.setItem('token', accessToken);
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  async function register(username: string, email: string, password: string) {
    loading.value = true;
    error.value = '';
    success.value = '';
    try {
      const { data } = await authApi.register({ username, email, password });
      setSession(data.accessToken, data.user);
      return true;
    } catch (e: unknown) {
      error.value = extractError(e);
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function login(username: string, password: string) {
    loading.value = true;
    error.value = '';
    success.value = '';
    try {
      const { data } = await authApi.login({ username, password });
      setSession(data.accessToken, data.user);
      return true;
    } catch (e: unknown) {
      error.value = extractError(e);
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function resetPassword(username: string, email: string, newPassword: string) {
    loading.value = true;
    error.value = '';
    success.value = '';
    try {
      const { data } = await authApi.resetPassword({ username, email, newPassword });
      success.value = data.message;
      return true;
    } catch (e: unknown) {
      error.value = extractError(e);
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe() {
    if (!token.value) return;
    try {
      const { data } = await authApi.me();
      user.value = data;
    } catch {
      logout();
    }
  }

  return {
    token,
    user,
    loading,
    error,
    success,
    isLoggedIn,
    setSession,
    logout,
    register,
    login,
    resetPassword,
    fetchMe,
  };
});

function extractError(e: unknown): string {
  if (e && typeof e === 'object' && 'response' in e) {
    const res = (e as { response?: { data?: { message?: string | string[] } } }).response;
    const msg = res?.data?.message;
    if (Array.isArray(msg)) return msg.join('；');
    if (typeof msg === 'string') return msg;
  }
  return '请求失败，请稍后重试';
}
