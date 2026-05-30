<template>
  <div class="page">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
      <h3>用户管理</h3>
      <button class="btn-add" @click="showAdd=true">+ 创建管理员</button>
    </div>

    <div class="table-head"><span class="col-info">用户</span><span class="col-role">角色</span><span class="col-time">加入时间</span><span class="col-act">操作</span></div>
    <div class="table-row" v-for="u in users" :key="u.id">
      <span class="col-info">
        <span class="u-name">{{ u.nickname }}<span v-if="isSuper && u.school" class="u-school">@{{ u.school.name }}</span></span>
        <span class="u-id">ID: {{ u.id }}</span>
      </span>
      <span class="col-role">
        <select v-model="u.role" @change="setRole(u)" :disabled="isNotSuper" class="role-select">
          <option value="user">用户</option>
          <option value="admin">管理员</option>
        </select>
      </span>
      <span class="col-time">{{ formatDate(u.createdAt) }}</span>
      <span class="col-act">
        <button class="btn ban" @click="ban(u,0)" v-if="u.status===1">封禁</button>
        <button class="btn unban" @click="ban(u,1)" v-else>解封</button>
      </span>
    </div>

    <div class="pager" v-if="total > pageSize">
      <span @click="goPage(page-1)" v-if="page>1">‹ 上一页</span>
      <span>{{ page }} / {{ Math.ceil(total/pageSize) }}</span>
      <span @click="goPage(page+1)" v-if="page*pageSize<total">下一页 ›</span>
    </div>

    <div class="overlay" v-if="showAdd" @click.self="showAdd=false">
      <div class="modal">
        <h4>创建管理员</h4>
        <select v-model="form.schoolId" class="inp" v-if="isSuper">
          <option :value="0" disabled>选择学校</option>
          <option v-for="s in schoolList" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
        <input v-model="form.username" class="inp" placeholder="登录账号" />
        <input v-model="form.password" type="text" class="inp" placeholder="密码（至少6位）" />
        <input v-model="form.nickname" class="inp" placeholder="昵称（可选）" />
        <div style="display:flex;gap:8px;margin-top:16px">
          <button class="btn-save" @click="doCreate" :disabled="creating">{{ creating?'创建中...':'确认创建' }}</button>
          <button class="btn-cancel" @click="showAdd=false">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import api from '../api/index.js';

const users = ref([]), page = ref(1), pageSize = ref(20), total = ref(0);
const isNotSuper = ref(true), isSuper = ref(false);
const showAdd = ref(false), creating = ref(false);
const form = ref({ username: '', password: '', nickname: '', schoolId: 0 });
const schoolList = ref([]);

function checkRole() {
  try {
    const token = localStorage.getItem('token');
    const payload = JSON.parse(atob(token.split('.')[1]));
    isNotSuper.value = payload.role !== 'super_admin';
    isSuper.value = payload.role === 'super_admin';
  } catch { isNotSuper.value = true; isSuper.value = false; }
}

onMounted(() => { checkRole(); load(); if (isSuper.value) loadSchools(); });

async function load() {
  try {
    const res = await api.get('/admin/users', { params: { page: page.value, pageSize: pageSize.value } });
    if (res.code===0) { users.value = res.data.list; total.value = res.data.total; }
  } catch {}
}

async function setRole(row) {
  try { await api.put('/admin/users/'+row.id+'/role', { role: row.role }); ElMessage.success('已更新'); }
  catch { load(); }
}

async function ban(row, status) {
  await api.put('/admin/users/'+row.id+'/ban', { status });
  ElMessage.success(status===1?'已解封':'已封禁'); load();
}

async function doCreate() {
  if (!form.value.username || !form.value.password) { ElMessage.warning('账号和密码不能为空'); return; }
  if (form.value.password.length < 6) { ElMessage.warning('密码至少6位'); return; }
  if (isSuper.value && !form.value.schoolId) { ElMessage.warning('请选择学校'); return; }
  creating.value = true;
  try {
    const data = { ...form.value };
    if (!isSuper.value) delete data.schoolId;
    const res = await api.post('/admin/create-admin', data);
    if (res.code===0) { ElMessage.success('创建成功，账号: '+form.value.username); showAdd.value = false; form.value = { username: '', password: '', nickname: '', schoolId: 0 }; load(); }
  } catch {} finally { creating.value = false; }
}

async function loadSchools() {
  try { const r = await api.get('/admin/schools'); if (r.code===0) schoolList.value = r.data; } catch {}
}

function goPage(p) { page.value = p; load(); }

function formatDate(t) { return t ? new Date(t).toLocaleDateString('zh-CN') : ''; }
</script>

<style scoped>
.page { max-width: 700px; }
h3 { font-size: 20px; font-weight: 600; margin-bottom: 20px; }
.table-head, .table-row { display: flex; align-items: center; padding: 14px 0; font-size: 13px; border-bottom: 1px solid #f5f5f7; }
.table-head { color: #8e8e93; padding-bottom: 10px; }
.col-info { flex: 1; display: flex; flex-direction: column; }
.u-name { font-weight: 500; }
.u-school { font-weight: 400; color: #007AFF; font-size: 12px; margin-left: 4px; }
.u-id { font-size: 11px; color: #8e8e93; margin-top: 2px; }
.col-role { width: 120px; }
.col-time { width: 110px; color: #8e8e93; text-align: center; }
.col-act { width: 80px; text-align: right; }
.role-select { padding: 4px 8px; border: 1px solid #e8e8ed; border-radius: 6px; font-size: 12px; outline: none; }
.btn { padding: 4px 12px; border-radius: 6px; border: none; font-size: 12px; cursor: pointer; }
.ban { background: #fde8e8; color: #FF3B30; }
.unban { background: #e8f8e8; color: #34C759; }
.pager { display: flex; justify-content: center; gap: 16px; margin-top: 20px; font-size: 13px; color: #8e8e93; }
.pager span { cursor: pointer; }
.pager span:hover { color: #1c1c1e; }
.btn-add { padding: 10px 20px; background: #1c1c1e; color: #fff; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; }
.overlay { position: fixed; inset: 0; background: rgba(0,0,0,.3); display: flex; justify-content: center; align-items: center; z-index: 100; }
.modal { background: #fff; border-radius: 14px; padding: 28px; width: 360px; }
.modal h4 { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
.inp { width: 100%; padding: 12px; border: 1px solid #e8e8ed; border-radius: 8px; font-size: 14px; outline: none; margin-bottom: 10px; box-sizing: border-box; background: #fff; }
.inp:focus { border-color: #1c1c1e; }
.btn-save { padding: 10px 20px; background: #1c1c1e; color: #fff; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; flex: 1; }
.btn-save:disabled { opacity: .5; }
.btn-cancel { padding: 10px 20px; background: #f5f5f7; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; }
h3 { margin: 0; }
</style>
