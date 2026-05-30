<template>
  <div class="page">
    <h3>浏览量</h3>
    <div class="views-row">
      <div class="view-today">
        <div class="v-label">今日浏览量</div>
        <div class="v-num">{{ (stats.todayViews || 0).toLocaleString() }}</div>
      </div>
      <div class="view-total">
        <div class="v-label">总浏览量</div>
        <div class="v-num">{{ (stats.totalViews || 0).toLocaleString() }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/index.js';
const stats = ref({ totalViews: 0, todayViews: 0 });
onMounted(async () => {
  try { const r = await api.get('/admin/stats'); if (r.code===0) stats.value = r.data; } catch {}
});
</script>

<style scoped>
.page { max-width: 800px; }
h3 { font-size: 20px; font-weight: 600; margin-bottom: 24px; }
.views-row { display: flex; gap: 16px; }
.view-today { flex: 3; background: #fff; border-radius: 14px; padding: 48px 40px; border: 1px solid #e8e8ed; }
.view-total { flex: 2; background: #fff; border-radius: 14px; padding: 48px 40px; border: 1px solid #e8e8ed; }
.v-label { font-size: 14px; color: #8e8e93; margin-bottom: 12px; }
.v-num { font-size: 56px; font-weight: 700; line-height: 1; }
.view-today .v-num { font-size: 64px; }
</style>
