<template>
  <div class="page">
    <h3>帖子管理</h3>

    <div class="filters">
      <div class="tabs">
        <span :class="{ active: activeTab === 'pending' }" @click="setTab('pending')">待审核</span>
        <span :class="{ active: activeTab === 'approved' }" @click="setTab('approved')">已通过</span>
        <span :class="{ active: activeTab === 'rejected' }" @click="setTab('rejected')">已拒绝</span>
      </div>
      <select v-model="catFilter" @change="load" class="cat-select" v-if="activeTab==='approved'">
        <option value="">全部分类</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="table-head"><span class="col-content">内容</span><span class="col-cat">分类</span><span class="col-author">作者</span><span class="col-time">时间</span><span class="col-act">操作</span></div>
    <div class="table-row" v-for="p in posts" :key="p.id" @click="showDetail(p)" style="cursor:pointer">
      <span class="col-content">{{ p.content?.slice(0, 35) || '-' }}</span>
      <span class="col-cat">{{ p.category }}</span>
      <span class="col-author">{{ p.author?.nickname }}</span>
      <span class="col-time">{{ formatDate(p.createdAt) }}</span>
      <span class="col-act" @click.stop>
        <template v-if="activeTab==='pending'">
          <button class="btn approve" @click="approve(p.id)">通过</button>
          <button class="btn reject" @click="reject(p.id)">拒绝</button>
        </template>
        <button class="btn del" @click="delPost(p.id)" v-else>删除</button>
      </span>
    </div>

    <el-dialog v-model="dialog" title="帖子详情" width="620px">
      <template v-if="detail">
        <div class="detail-grid">
          <div class="dl"><span>作者</span>{{ detail.author?.nickname }} (ID: {{ detail.userId }})</div>
          <div class="dl"><span>分类</span>{{ detail.category || '-' }}</div>
          <div class="dl"><span>状态</span><span class="tag" :class="detail.status">{{ detail.status==='approved'?'已通过':detail.status==='pending'?'待审核':'已拒绝' }}</span></div>
          <div class="dl"><span>匿名</span>{{ detail.isAnonymous ? '是' : '否' }}</div>
          <div class="dl"><span>赞 / 评 / 浏览</span>{{ detail.likeCount }} / {{ detail.commentCount }} / {{ detail.viewCount }}</div>
          <div class="dl"><span>发布时间</span>{{ formatTime(detail.createdAt) }}</div>
          <div v-if="detail.auditReason" class="dl"><span>拒绝理由</span>{{ detail.auditReason }}</div>
        </div>
        <div class="content-box">{{ detail.content }}</div>
        <div v-if="detail.images?.length" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <img v-for="(url,i) in detail.images" :key="i" :src="url" style="width:100px;height:100px;object-fit:cover;border-radius:8px" />
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessageBox } from 'element-plus';
import api from '../api/index.js';

const activeTab = ref('pending'), posts = ref([]), dialog = ref(false), detail = ref(null);
const catFilter = ref('');
const categories = ['日常投稿','宝藏店铺','工作兼职','便民信息','二手闲置','拼车代帮','羊毛福利','打听求助','交友捞人','吐槽爆料','树洞投稿','失物招领'];

onMounted(() => load());

async function load() {
  try {
    const params = { status: activeTab.value, pageSize: 100 };
    if (catFilter.value) params.category = catFilter.value;
    const res = await api.get('/admin/posts', { params });
    if (res.code===0) posts.value = res.data.list;
  } catch {}
}
function setTab(t) { activeTab.value = t; catFilter.value = ''; load(); }

async function showDetail(p) {
  try { const res = await api.get('/posts/' + p.id); if (res.code===0) { detail.value = res.data; dialog.value = true; } } catch {}
}
async function approve(id) { await api.put('/admin/posts/' + id + '/audit', { status: 'approved' }); load(); }
function reject(id) { ElMessageBox.prompt('拒绝理由').then(async ({ value }) => { await api.put('/admin/posts/' + id + '/audit', { status: 'rejected', reason: value || '违规内容' }); load(); }).catch(() => {}); }
async function delPost(id) { try { await ElMessageBox.confirm('确定删除？'); } catch { return; } await api.delete('/admin/posts/' + id); load(); }

function formatDate(t) { return t ? new Date(t).toLocaleDateString('zh-CN') : ''; }
function formatTime(t) { return t ? new Date(t).toLocaleString('zh-CN') : ''; }
</script>

<style scoped>
.page { max-width: 900px; }
h3 { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
.filters { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.tabs { display: flex; gap: 4px; }
.tabs span { padding: 8px 16px; border-radius: 8px; font-size: 13px; cursor: pointer; color: #8e8e93; }
.tabs span.active { background: #f5f5f7; color: #1c1c1e; font-weight: 500; }
.cat-select { padding: 6px 12px; border: 1px solid #e8e8ed; border-radius: 8px; font-size: 13px; color: #1c1c1e; outline: none; }
.table-head, .table-row { display: flex; align-items: center; padding: 12px 0; font-size: 13px; border-bottom: 1px solid #f5f5f7; }
.table-head { color: #8e8e93; padding-bottom: 8px; }
.col-content { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.col-cat { width: 80px; text-align: center; color: #8e8e93; }
.col-author { width: 90px; text-align: center; color: #8e8e93; }
.col-time { width: 90px; text-align: center; color: #8e8e93; font-size: 12px; }
.col-act { width: 120px; text-align: right; display: flex; gap: 6px; justify-content: flex-end; }
.btn { padding: 4px 12px; border-radius: 6px; border: none; font-size: 12px; cursor: pointer; font-weight: 500; }
.approve { background: #e8f8e8; color: #34C759; }
.reject { background: #fde8e8; color: #FF3B30; }
.del { background: #f5f5f7; color: #8e8e93; }
.tag { font-size: 11px; padding: 2px 8px; border-radius: 4px; }
.tag.approved { background: #e8f8e8; color: #34C759; }
.tag.pending { background: #fff3e0; color: #FF9500; }
.tag.rejected { background: #fde8e8; color: #FF3B30; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; margin-bottom: 16px; font-size: 13px; }
.dl span { color: #8e8e93; margin-right: 8px; }
.content-box { background: #f5f5f7; padding: 16px; border-radius: 10px; line-height: 1.6; white-space: pre-wrap; font-size: 14px; }
</style>
