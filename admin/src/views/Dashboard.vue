<template>
  <div class="page">
    <h3>数据概览</h3>

    <div class="cards-grid">
        <div class="user-card">
          <div class="user-label">总用户</div>
          <div class="user-num">{{ stats.totalUsers }}</div>
          <div class="user-sub">今日新增 {{ stats.newUsersToday || 0 }}</div>
        </div>
        <div class="card" v-for="c in cardList" :key="c.label">
          <div class="card-num">{{ c.num }}</div>
          <div class="card-label">{{ c.label }}</div>
        </div>
    </div>

    <div class="section">
      <h4>热门帖子</h4>
      <div class="simple-list" v-if="hotPosts && hotPosts.length">
        <div class="simple-row" v-for="(p,i) in hotPosts" :key="p.id">
          <span class="hot-rank">{{ i+1 }}</span>
          <span class="s-content">{{ p.content?.slice(0, 30) }}</span>
          <span class="s-meta">赞{{ p.likeCount }} 评{{ p.commentCount }} 阅{{ p.viewCount }}</span>
        </div>
      </div>
      <div class="empty" v-else>暂无数据</div>
    </div>

    <div style="display:flex;gap:14px">
      <div class="section" style="flex:1">
        <h4>待审核</h4>
        <div class="simple-list" v-if="pendingPosts && pendingPosts.length">
          <div class="simple-row" v-for="p in pendingPosts" :key="p.id">
            <span class="s-content">{{ p.content?.slice(0, 30) }}</span>
            <span class="s-act"><button class="btn-ok" @click="quickApprove(p.id)">通过</button></span>
          </div>
        </div>
        <div class="empty" v-else>暂无</div>
      </div>
      <div class="section" style="flex:1">
        <h4>最近帖子</h4>
        <div class="simple-list" v-if="recentPosts.length">
          <div class="simple-row" v-for="p in recentPosts" :key="p.id">
            <span class="s-content">{{ p.content?.slice(0, 30) }}</span>
            <span class="s-meta">{{ formatDate(p.createdAt) }}</span>
          </div>
        </div>
        <div class="empty" v-else>暂无</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api/index.js';

const stats = ref({ totalUsers:0, totalPosts:0, pendingPosts:0, totalComments:0, newPostsToday:0, newUsersToday:0, totalViews:0, todayViews:0, hotPosts:[] });
const pendingPosts = ref([]), recentPosts = ref([]), hotPosts = ref([]);

onMounted(async () => {
  try { const r = await api.get('/admin/stats'); if (r.code===0) { stats.value = r.data; hotPosts.value = r.data.hotPosts || []; } } catch {}
  try { const r = await api.get('/admin/posts', { params: { status: 'pending', pageSize: 5 } }); if (r.code===0) pendingPosts.value = r.data.list; } catch {}
  try { const r = await api.get('/admin/posts', { params: { status: 'approved', pageSize: 8 } }); if (r.code===0) recentPosts.value = r.data.list; } catch {}
});

async function quickApprove(id) {
  await api.put('/admin/posts/' + id + '/audit', { status: 'approved' });
  pendingPosts.value = pendingPosts.value.filter(p => p.id !== id);
  stats.value.pendingPosts--;
}

const cardList = computed(() => [
  { num: stats.value.newUsersToday || 0, label: '今日新增' },
  { num: stats.value.totalPosts, label: '总帖子' },
  { num: stats.value.newPostsToday || 0, label: '今日发帖' },
  { num: stats.value.pendingPosts, label: '待审核' },
  { num: stats.value.totalComments || 0, label: '总评论' },
]);

function formatDate(t) { return t ? new Date(t).toLocaleDateString('zh-CN') : ''; }
</script>

<style scoped>
.page { max-width: 1000px; }
h3 { font-size: 20px; font-weight: 600; margin-bottom: 20px; }
.cards-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
.user-card { background: #fff; border-radius: 14px; padding: 24px 20px; border: 1px solid #e8e8ed; grid-column: span 1; }
.user-label { font-size: 13px; color: #8e8e93; margin-bottom: 8px; }
.user-num { font-size: 42px; font-weight: 700; line-height: 1; }
.user-sub { font-size: 13px; color: #8e8e93; margin-top: 8px; }
.user-sub { font-size: 13px; color: #8e8e93; margin-top: 8px; }
.card { background: #fff; border-radius: 14px; padding: 24px 20px; border: 1px solid #e8e8ed; text-align: center; }
.card-num { font-size: 28px; font-weight: 700; }
.card-label { font-size: 12px; color: #8e8e93; margin-top: 4px; }
.section { background: #fff; border-radius: 14px; padding: 20px 24px; border: 1px solid #e8e8ed; margin-bottom: 14px; }
h4 { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.simple-row { display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid #f5f5f7; font-size: 13px; }
.simple-row:last-child { border-bottom: none; }
.s-content { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.s-meta { width: 100px; color: #8e8e93; text-align: right; font-size: 12px; }
.s-act { width: 60px; text-align: right; }
.hot-rank { width: 24px; font-weight: 700; font-size: 15px; color: #1c1c1e; }
.btn-ok { padding: 4px 12px; border-radius: 6px; border: none; font-size: 12px; cursor: pointer; background: #e8f8e8; color: #34C759; }
.empty { text-align: center; color: #8e8e93; font-size: 13px; padding: 16px 0; }
</style>
