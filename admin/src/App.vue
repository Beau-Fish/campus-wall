<template>
  <el-container v-if="hasToken" class="layout">
    <el-aside width="220px" class="sidebar">
      <div class="logo">Beau-back</div>
      <div class="menu">
        <div class="menu-item" :class="{ active: route.path === '/' }" @click="router.push('/')" v-if="!isSuperAdmin">
          <span>数据概览</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/schools' }" @click="router.push('/schools')" v-if="isSuperAdmin">
          <span>学校概览</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/posts' }" @click="router.push('/posts')" v-if="!isSuperAdmin">
          <span>帖子管理</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/users' }" @click="router.push('/users')">
          <span>用户管理</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/views' }" @click="router.push('/views')">
          <span>浏览量</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/announcements' }" @click="router.push('/announcements')" v-if="!isSuperAdmin">
          <span>公告管理</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/reports' }" @click="router.push('/reports')">
          <span>举报管理</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/logs' }" @click="router.push('/logs')">
          <span>操作日志</span><span class="arrow">›</span>
        </div>
        <div class="menu-item" :class="{ active: route.path === '/settings' }" @click="router.push('/settings')">
          <span>设置</span><span class="arrow">›</span>
        </div>
      </div>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span class="title">{{ route.meta.title }}</span>
        <span class="logout" @click="logout">退出登录 ›</span>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
  <router-view v-else />
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const hasToken = computed(() => !!localStorage.getItem('token'));

const isSuperAdmin = computed(() => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role === 'super_admin';
  } catch { return false; }
});

function logout() {
  localStorage.removeItem('token');
  router.push('/login');
}
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, 'Helvetica Neue', sans-serif; background: #f5f5f7; }
.layout { min-height: 100vh; }
.sidebar { background: #1c1c1e; border-right: none; }
.logo { font-size: 20px; font-weight: 700; padding: 28px 24px; color: #fff; letter-spacing: -0.5px; }
.menu { padding: 0 12px; }
.menu-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; border-radius: 10px; cursor: pointer;
  font-size: 15px; color: #8e8e93; margin-bottom: 2px; transition: all .15s;
}
.menu-item:hover { background: rgba(255,255,255,.06); color: #fff; }
.menu-item.active { background: rgba(255,255,255,.08); color: #fff; font-weight: 600; }
.arrow { font-size: 18px; color: #555; }
.menu-item.active .arrow { color: #fff; }
.header { background: #fff; border-bottom: 1px solid #e8e8ed; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 56px; }
.title { font-size: 16px; font-weight: 500; color: #1c1c1e; }
.logout { font-size: 14px; color: #8e8e93; cursor: pointer; }
.logout:hover { color: #1c1c1e; }
.main { background: #f5f5f7; min-height: calc(100vh - 56px); padding: 24px 32px; }
</style>
