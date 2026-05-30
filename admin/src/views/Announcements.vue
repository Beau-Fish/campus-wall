<template>
  <div class="page">
    <h3>公告管理</h3>
    <div style="display:flex;gap:8px;margin-bottom:16px">
      <input v-model="content" class="ann-input" placeholder="公告内容" />
      <button class="btn-save" @click="add">发布</button>
    </div>
    <div class="list">
      <div class="item" v-for="a in list" :key="a.id">
        <span class="i-content">{{ a.content }}</span>
        <span class="i-time">{{ formatDate(a.createdAt) }}</span>
        <button class="btn-del" @click="del(a.id)">删除</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/index.js';
const list = ref([]), content = ref('');
onMounted(() => load());
async function load() { try { const r = await api.get('/admin/announcements'); if (r.code===0) list.value = r.data; } catch {} }
async function add() { if (!content.value.trim()) return; await api.post('/admin/announcements', { content: content.value }); content.value = ''; load(); }
async function del(id) { await api.delete('/admin/announcements/' + id); load(); }
function formatDate(t) { return t ? new Date(t).toLocaleDateString('zh-CN') : ''; }
</script>
<style scoped>
.page { max-width: 700px; } h3 { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
.ann-input { flex: 1; padding: 10px 14px; border: 1px solid #e8e8ed; border-radius: 10px; font-size: 14px; outline: none; }
.btn-save { padding: 10px 20px; background: #1c1c1e; color: #fff; border: none; border-radius: 10px; cursor: pointer; font-size: 13px; }
.list { margin-top: 16px; }
.item { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #f5f5f7; font-size: 13px; }
.i-content { flex: 1; }
.i-time { width: 100px; color: #8e8e93; font-size: 12px; text-align: center; }
.btn-del { padding: 2px 10px; border: none; background: #fde8e8; color: #FF3B30; border-radius: 6px; cursor: pointer; font-size: 12px; }
</style>
