import { createRouter, createWebHashHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Dashboard from '../views/Dashboard.vue';
import Posts from '../views/Posts.vue';
import Users from '../views/Users.vue';
import Schools from '../views/Schools.vue';
import Views from '../views/Views.vue';
import Announcements from '../views/Announcements.vue';
import Reports from '../views/Reports.vue';
import Logs from '../views/Logs.vue';
import Settings from '../views/Settings.vue';

const routes = [
  { path: '/login', component: Login, meta: { title: 'Beau-back' } },
  { path: '/', component: Dashboard, meta: { title: '数据概览', auth: true } },
  { path: '/posts', component: Posts, meta: { title: '帖子管理', auth: true } },
  { path: '/users', component: Users, meta: { title: '用户管理', auth: true } },
  { path: '/views', component: Views, meta: { title: '浏览量', auth: true } },
  { path: '/announcements', component: Announcements, meta: { title: '公告管理', auth: true } },
  { path: '/reports', component: Reports, meta: { title: '举报管理', auth: true } },
  { path: '/logs', component: Logs, meta: { title: '操作日志', auth: true } },
  { path: '/settings', component: Settings, meta: { title: '设置', auth: true } },
  { path: '/schools', component: Schools, meta: { title: '学校概览', auth: true } },
];

const router = createRouter({ history: createWebHashHistory(), routes });
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.auth && !token) next('/login');
  else next();
});
export default router;
