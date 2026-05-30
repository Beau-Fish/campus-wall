<template>
  <div class="page">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <h3>学校概览</h3>
      <el-button type="primary" @click="showAdd">添加学校</el-button>
    </div>

    <div class="stats-row">
      <div class="stat-card" v-for="s in schools" :key="s.id">
        <div class="stat-name">
          <img v-if="s.logo" :src="s.logo" class="stat-logo" />
          <span>{{ s.name }}</span>
        </div>
        <div class="stat-nums">
          <div class="stat-num">{{ s.userCount }}<span>用户</span></div>
          <div class="stat-num">{{ s.postCount }}<span>帖子</span></div>
          <div class="stat-num">{{ s.viewCount || 0 }}<span>浏览</span></div>
        </div>
        <div class="stat-code">邀请码: {{ s.code }}</div>
        <div style="display:flex;gap:8px">
          <el-button size="small" @click="showEdit(s)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(s)">删除</el-button>
        </div>
      </div>
    </div>

    <el-dialog v-model="dialog" :title="editing?'编辑学校':'添加学校'" width="500px">
      <el-form label-width="80px">
        <el-form-item label="学校名称">
          <el-input v-model="form.name" placeholder="如：北京大学" />
        </el-form-item>
        <el-form-item label="邀请码">
          <el-input v-model="form.code" placeholder="如：bjdx" :disabled="editing" />
        </el-form-item>
        <el-form-item label="Logo URL">
          <el-input v-model="form.logo" placeholder="图片链接" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog=false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import api from '../api/index.js';

const schools = ref([]), loading = ref(false), dialog = ref(false), editing = ref(false), editId = ref(null);
const form = ref({ name: '', code: '', logo: '' });

onMounted(() => load());

async function load() {
  loading.value = true;
  try { const res = await api.get('/admin/schools'); if (res.code===0) schools.value = res.data; } catch {}
  loading.value = false;
}

function showAdd() { editing.value = false; editId.value = null; form.value = { name: '', code: '', logo: '' }; dialog.value = true; }
function showEdit(row) { editing.value = true; editId.value = row.id; form.value = { name: row.name, code: row.code, logo: row.logo||'' }; dialog.value = true; }

async function save() {
  if (!form.value.name || !form.value.code) { ElMessage.warning('名称和邀请码不能为空'); return; }
  try {
    if (editing.value) { await api.put('/admin/schools/'+editId.value, form.value); }
    else { await api.post('/admin/schools', form.value); }
    ElMessage.success('保存成功'); dialog.value = false; load();
  } catch {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除 '+row.name+'？'); } catch { return; }
  await api.delete('/admin/schools/'+row.id);
  ElMessage.success('已删除'); load();
}
</script>

<style scoped>
.page { padding: 16px; }
h3 { margin: 0; }
.stats-row { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 16px; }
.stat-card { background: #fff; border-radius: 12px; padding: 20px; flex: 1 1 calc(33% - 12px); min-width: 260px; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
.stat-name { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 600; margin-bottom: 12px; }
.stat-logo { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
.stat-nums { display: flex; gap: 24px; margin-bottom: 8px; }
.stat-num { font-size: 28px; font-weight: 700; color: #007AFF; }
.stat-num span { font-size: 12px; color: #999; margin-left: 4px; font-weight: 400; }
.stat-code { font-size: 12px; color: #999; margin-bottom: 12px; }
</style>
