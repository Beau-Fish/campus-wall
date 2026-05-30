<template>
  <div class="login-container">
    <div class="login-card">
      <div class="logo">Beau-back</div>
      <div class="desc">管理员登录</div>
      <input v-model="username" class="input" placeholder="管理员账号" />
      <input v-model="password" type="password" class="input" placeholder="密码" />
      <button class="login-btn" :disabled="loading" @click="login">{{ loading ? '登录中...' : '登 录 ›' }}</button>
      <div class="tip" @click="showToken=true">或使用 Token 登录</div>
      <textarea v-if="showToken" v-model="token" class="token-input" :rows="2" placeholder="粘贴 JWT Token" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import api from '../api/index.js';

const username = ref(''), password = ref(''), token = ref(''), showToken = ref(false);
const loading = ref(false);

async function login() {
  if (showToken && token.value.trim()) {
    localStorage.setItem('token', token.value.trim());
    location.reload();
    return;
  }
  if (!username.value || !password.value) {
    ElMessage.warning('请输入账号和密码');
    return;
  }
  loading.value = true;
  try {
    const res = await api.post('/admin/login', { username: username.value, password: password.value });
    if (res.code === 0) {
      localStorage.setItem('token', res.data.token);
      ElMessage.success('登录成功');
      location.reload();
    } else {
      ElMessage.error(res.message || '登录失败');
    }
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '网络错误，请检查服务器是否运行');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-container { display: flex; justify-content: center; align-items: center; height: 100vh; background: #f5f5f7; }
.login-card { width: 400px; text-align: center; }
.logo { font-size: 28px; font-weight: 700; margin-bottom: 4px; color: #1c1c1e; }
.desc { font-size: 14px; color: #8e8e93; margin-bottom: 24px; }
.input { width: 100%; padding: 14px; border: 1px solid #e8e8ed; border-radius: 10px; font-size: 14px; outline: none; box-sizing: border-box; margin-bottom: 12px; }
.input:focus { border-color: #1c1c1e; }
.login-btn { width: 100%; padding: 14px; background: #1c1c1e; color: #fff; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; font-weight: 500; }
.tip { font-size: 12px; color: #8e8e93; margin-top: 12px; cursor: pointer; }
.token-input { width: 100%; margin-top: 12px; padding: 10px; border: 1px solid #e8e8ed; border-radius: 10px; font-size: 12px; resize: none; box-sizing: border-box; }
</style>
