<template>
  <div class="page">
    <h3>操作日志</h3>
    <div class="list"><div class="item" v-for="l in list" :key="l.id">
      <span class="i-act">{{ l.action }}</span>
      <span class="i-user">{{ l.user?.nickname }}</span>
      <span class="i-time">{{ formatTime(l.createdAt) }}</span>
    </div><div class="empty" v-if="list.length===0">暂无日志</div></div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'; import api from '../api/index.js';
const list = ref([]); onMounted(() => load());
async function load() { try { const r = await api.get('/admin/logs'); if (r.code===0) list.value = r.data; } catch {} }
function formatTime(t) { return t ? new Date(t).toLocaleString('zh-CN') : ''; }
</script>
<style scoped>
.page { max-width: 700px; } h3 { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
.item { display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid #f5f5f7; font-size: 13px; }
.i-act { flex: 1; font-weight: 500; } .i-user { width: 100px; color: #8e8e93; text-align: center; } .i-time { width: 160px; color: #8e8e93; text-align: right; font-size: 12px; }
.empty { text-align: center; color: #8e8e93; padding: 20px; }
</style>
