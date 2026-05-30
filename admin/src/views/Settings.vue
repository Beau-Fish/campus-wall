<template>
  <div class="page">
    <h3>学校设置</h3>
    <div class="card">
      <div class="row"><span>学校名称</span><input v-model="form.name" class="inp" /></div>
      <div class="row"><span>Logo URL</span><input v-model="form.logo" class="inp" placeholder="https://..." /></div>
      <div class="row"><span>邀请码</span><input v-model="form.code" class="inp" /></div>
      <button class="btn" @click="save">保存 ›</button>
    </div>

    <h3 style="margin-top:32px">设置密码</h3>
    <div class="card">
      <div class="row"><span>新密码</span><input v-model="pw" type="password" class="inp" placeholder="至少6位" /></div>
      <button class="btn" @click="setPw">设置密码 ›</button>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'; import api from '../api/index.js';
import { ElMessage } from 'element-plus';
const form = ref({ name: '', logo: '', code: '' }), pw = ref('');
onMounted(async () => {
  try { const r = await api.get('/admin/school-settings'); if (r.code===0) form.value = { name: r.data.name||'', logo: r.data.logo||'', code: r.data.code||'' }; } catch {}
});
async function save() {
  try {
    const r = await api.put('/admin/school-settings', form.value);
    if (r.code===0) ElMessage.success('保存成功');
  } catch {}
}
async function setPw() {
  if (pw.value.length < 6) { ElMessage.warning('密码至少6位'); return; }
  try {
    const r = await api.put('/admin/password', { password: pw.value });
    if (r.code===0) { pw.value = ''; ElMessage.success('密码已设置'); }
  } catch {}
}
</script>
<style scoped>
.page { max-width: 500px; } h3 { font-size: 20px; font-weight: 600; margin-bottom: 16px; }
.card { background: #fff; border-radius: 14px; padding: 24px; border: 1px solid #e8e8ed; }
.row { display: flex; align-items: center; margin-bottom: 14px; font-size: 14px; }
.row span { width: 80px; color: #8e8e93; }
.inp { flex: 1; padding: 10px; border: 1px solid #e8e8ed; border-radius: 8px; font-size: 14px; outline: none; }
.btn { padding: 10px 24px; background: #1c1c1e; color: #fff; border: none; border-radius: 10px; cursor: pointer; font-size: 14px; margin-top: 4px; }
</style>
