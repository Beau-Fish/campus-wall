<template>
  <div class="page">
    <h3>举报管理</h3>
    <div class="list"><div class="item" v-for="r in list" :key="r.id">
      <div class="i-body"><div class="i-reason">举报理由: {{ r.reason }}</div><div class="i-post">{{ r.post?.content?.slice(0, 40) }}</div></div>
      <span class="i-user">{{ r.user?.nickname }}</span>
      <button class="btn-ok" @click="handle(r.id)">已处理</button>
    </div><div class="empty" v-if="list.length===0">暂无举报</div></div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'; import api from '../api/index.js';
const list = ref([]); onMounted(() => load());
async function load() { try { const r = await api.get('/admin/reports'); if (r.code===0) list.value = r.data; } catch {} }
async function handle(id) { await api.put('/admin/reports/' + id); load(); }
</script>
<style scoped>
.page { max-width: 700px; } h3 { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
.item { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #f5f5f7; font-size: 13px; }
.i-body { flex: 1; } .i-reason { font-weight: 500; margin-bottom: 4px; } .i-post { color: #8e8e93; font-size: 12px; }
.i-user { width: 80px; color: #8e8e93; text-align: center; }
.btn-ok { padding: 4px 12px; border: none; background: #e8f8e8; color: #34C759; border-radius: 6px; cursor: pointer; font-size: 12px; }
.empty { text-align: center; color: #8e8e93; padding: 20px; }
</style>
