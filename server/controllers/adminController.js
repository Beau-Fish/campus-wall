import prisma from '../utils/prisma.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { success, fail, paginate } from '../utils/response.js';

export async function adminLogin(ctx) {
  const { username, password } = ctx.request.body;

  if (!username || !password) {
    ctx.body = fail('请输入账号和密码');
    return;
  }

  const user = await prisma.user.findFirst({
    where: { username },
  });

  if (!user) {
    ctx.body = fail('账号或密码错误');
    return;
  }

  if (user.role !== 'admin' && user.role !== 'super_admin') {
    ctx.body = fail('无管理员权限');
    return;
  }

  if (user.status !== 1) {
    ctx.body = fail('账号已被禁用');
    return;
  }

  if (!user.password) {
    ctx.body = fail('账号未设置密码');
    return;
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    ctx.body = fail('账号或密码错误');
    return;
  }

  const token = jwt.sign(
    { id: user.id, openid: user.openid, schoolId: user.schoolId, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  ctx.body = success({
    token,
    user: {
      id: user.id,
      nickname: user.nickname,
      username: user.username,
      role: user.role,
    },
  }, '登录成功');
}

export async function auditPosts(ctx) {
  const { page = 1, pageSize = 20, status = 'pending' } = ctx.query;
  const schoolId = ctx.state.user.schoolId;

  const where = { schoolId, status };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, nickname: true, avatar: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  ctx.body = paginate(posts, total, Number(page), Number(pageSize));
}

export async function audit(ctx) {
  const { id } = ctx.params;
  const { status, reason } = ctx.request.body;
  const { id: userId, schoolId } = ctx.state.user;

  if (!['approved', 'rejected'].includes(status)) {
    ctx.body = fail('审核状态只能为 approved 或 rejected');
    return;
  }

  const post = await prisma.post.findFirst({
    where: { id: Number(id), schoolId },
  });

  if (!post) {
    ctx.body = fail('帖子不存在');
    return;
  }

  if (post.status !== 'pending') {
    ctx.body = fail('该帖子已经被审核过了');
    return;
  }

  const updated = await prisma.post.update({
    where: { id: post.id },
    data: {
      status,
      auditBy: userId,
      auditAt: new Date(),
      auditReason: status === 'rejected' ? (reason || '违规内容') : null,
    },
  });

  ctx.body = success(updated, status === 'approved' ? '审核通过' : '已拒绝');
}

export async function stats(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalPosts, pendingPosts, totalUsers, viewAgg, todayViewAgg] = await Promise.all([
    prisma.post.count({ where: { schoolId, status: 'approved' } }),
    prisma.post.count({ where: { schoolId, status: 'pending' } }),
    prisma.user.count({ where: { schoolId } }),
    prisma.post.aggregate({ where: { schoolId }, _sum: { viewCount: true } }),
    prisma.post.aggregate({ where: { schoolId, createdAt: { gte: today } }, _sum: { viewCount: true } }),
  ]);

  ctx.body = success({
    totalPosts,
    pendingPosts,
    totalUsers,
    totalViews: viewAgg._sum.viewCount || 0,
    todayViews: todayViewAgg._sum.viewCount || 0,
  });
}

export async function userList(ctx) {
  const { page = 1, pageSize = 20 } = ctx.query;
  const user = ctx.state.user;

  const where = user.role === 'super_admin'
    ? { role: { in: ['admin', 'super_admin'] } }
    : { schoolId: user.schoolId };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        nickname: true,
        avatar: true,
        openid: true,
        role: true,
        status: true,
        createdAt: true,
        school: { select: { id: true, name: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  ctx.body = paginate(users, total, Number(page), Number(pageSize));
}

export async function banUser(ctx) {
  const { id } = ctx.params;
  const { status } = ctx.request.body;
  const currentUser = ctx.state.user;

  if (![0, 1].includes(status)) {
    ctx.body = fail('status 只能是 0(封禁) 或 1(正常)');
    return;
  }

  if (Number(id) === currentUser.id) {
    ctx.body = fail('不能操作自己');
    return;
  }

  const where = currentUser.role === 'super_admin'
    ? { id: Number(id) }
    : { id: Number(id), schoolId: currentUser.schoolId };

  const user = await prisma.user.findFirst({ where });

  if (!user) {
    ctx.body = fail('用户不存在');
    return;
  }

  if (currentUser.role !== 'super_admin' && user.role !== 'user') {
    ctx.body = fail('没有权限');
    return;
  }

  await prisma.user.update({ where: { id: user.id }, data: { status } });
  ctx.body = success(null, status === 1 ? '已解封' : '已封禁');
}

export async function deletePost(ctx) {
  const { id } = ctx.params;
  await prisma.post.update({ where: { id: Number(id) }, data: { status: 'deleted' } });
  ctx.body = success(null, '已删除');
}

export async function schoolList(ctx) {
  const schools = await prisma.school.findMany({
    select: { id: true, name: true, code: true, logo: true, status: true, config: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  const counts = await Promise.all(schools.map(async (s) => {
    const [users, posts] = await Promise.all([
      prisma.user.count({ where: { schoolId: s.id } }),
      prisma.post.count({ where: { schoolId: s.id } }),
    ]);
    return { ...s, userCount: users, postCount: posts };
  }));
  ctx.body = success(counts);
}

export async function createSchool(ctx) {
  const { name, code, logo, config } = ctx.request.body;
  if (!name || !code) { ctx.body = fail('名称和邀请码不能为空'); return; }
  const existing = await prisma.school.findFirst({ where: { code } });
  if (existing) { ctx.body = fail('邀请码已被占用'); return; }
  const school = await prisma.school.create({ data: { name, code, logo: logo || null, config: config || {} } });
  ctx.body = success(school, '创建成功');
}

export async function updateSchool(ctx) {
  const { id } = ctx.params;
  const { name, logo, config } = ctx.request.body;
  const school = await prisma.school.update({ where: { id: Number(id) }, data: { ...(name ? { name } : {}), ...(logo !== undefined ? { logo } : {}), ...(config ? { config } : {}) } });
  ctx.body = success(school, '更新成功');
}

export async function deleteSchool(ctx) {
  const { id } = ctx.params;
  const schoolId = Number(id);
  await prisma.auditLog.deleteMany({ where: { schoolId } });
  await prisma.report.deleteMany({ where: { schoolId } });
  await prisma.announcement.deleteMany({ where: { schoolId } });
  await prisma.notification.deleteMany({ where: { schoolId } });
  await prisma.like.deleteMany({ where: { schoolId } });
  await prisma.comment.deleteMany({ where: { schoolId } });
  await prisma.post.deleteMany({ where: { schoolId } });
  await prisma.user.deleteMany({ where: { schoolId } });
  await prisma.school.delete({ where: { id: schoolId } });
  ctx.body = success(null, '已删除');
}

export async function setUserRole(ctx) {
  const { id } = ctx.params;
  const { role } = ctx.request.body;
  if (!['user', 'admin', 'super_admin'].includes(role)) { ctx.body = fail('角色错误'); return; }
  await prisma.user.update({ where: { id: Number(id) }, data: { role } });
  ctx.body = success(null, '角色已更新');
}

async function addLog(schoolId, userId, action) {
  await prisma.auditLog.create({ data: { schoolId, userId, action } }).catch(() => {});
}

export async function listAnnouncements(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const list = await prisma.announcement.findMany({
    where: { schoolId },
    orderBy: { createdAt: 'desc' },
  });
  ctx.body = success(list);
}

export async function createAnnouncement(ctx) {
  const { content } = ctx.request.body;
  if (!content) { ctx.body = fail('内容不能为空'); return; }
  const schoolId = ctx.state.user.schoolId;
  const a = await prisma.announcement.create({ data: { schoolId, content } });
  addLog(schoolId, ctx.state.user.id, '发布公告');
  ctx.body = success(a, '发布成功');
}

export async function deleteAnnouncement(ctx) {
  const { id } = ctx.params;
  const schoolId = ctx.state.user.schoolId;
  await prisma.announcement.deleteMany({ where: { id: Number(id), schoolId } });
  addLog(schoolId, ctx.state.user.id, '删除公告');
  ctx.body = success(null, '已删除');
}

export async function listReports(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const list = await prisma.report.findMany({
    where: { schoolId },
    orderBy: { createdAt: 'desc' },
    include: {
      post: { select: { id: true, content: true } },
      user: { select: { id: true, nickname: true } },
    },
  });
  ctx.body = success(list);
}

export async function handleReport(ctx) {
  const { id } = ctx.params;
  const schoolId = ctx.state.user.schoolId;
  await prisma.report.updateMany({
    where: { id: Number(id), schoolId },
    data: { status: 'handled' },
  });
  addLog(schoolId, ctx.state.user.id, '处理举报');
  ctx.body = success(null, '已处理');
}

export async function listLogs(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const { page = 1, pageSize = 30 } = ctx.query;
  const [list, total] = await Promise.all([
    prisma.auditLog.findMany({
      where: { schoolId },
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, nickname: true } } },
    }),
    prisma.auditLog.count({ where: { schoolId } }),
  ]);
  ctx.body = paginate(list, total, Number(page), Number(pageSize));
}

export async function updateSchoolSettings(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const { name, logo, code } = ctx.request.body;
  const data = {};
  if (name) data.name = name;
  if (logo !== undefined) data.logo = logo;
  if (code) {
    const exist = await prisma.school.findFirst({ where: { code, NOT: { id: schoolId } } });
    if (exist) { ctx.body = fail('邀请码已占用'); return; }
    data.code = code;
  }
  const school = await prisma.school.update({ where: { id: schoolId }, data });
  addLog(schoolId, ctx.state.user.id, '更新学校设置');
  ctx.body = success(school, '设置已保存');
}

export async function getSchoolSettings(ctx) {
  const schoolId = ctx.state.user.schoolId;
  const school = await prisma.school.findUnique({ where: { id: schoolId } });
  ctx.body = success(school);
}

export async function setPassword(ctx) {
  const { password } = ctx.request.body;
  if (!password || password.length < 6) { ctx.body = fail('密码至少6位'); return; }
  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: ctx.state.user.id },
    data: { password: hashedPassword },
  });
  ctx.body = success(null, '密码已设置');
}

export async function createAdmin(ctx) {
  const { schoolId, username, password, nickname } = ctx.request.body;
  const user = ctx.state.user;

  if (!username || !password) { ctx.body = fail('账号和密码不能为空'); return; }
  if (password.length < 6) { ctx.body = fail('密码至少6位'); return; }

  const targetSchoolId = user.role === 'super_admin' ? (schoolId || user.schoolId) : user.schoolId;

  const exist = await prisma.user.findFirst({ where: { username } });
  if (exist) { ctx.body = fail('该用户名已存在'); return; }

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await prisma.user.create({
    data: {
      schoolId: targetSchoolId,
      openid: 'admin_' + username + '_' + Date.now(),
      username,
      password: hashedPassword,
      nickname: nickname || username,
      role: 'admin',
    },
  });

  addLog(targetSchoolId, user.id, `创建管理员: ${username}`);
  ctx.body = success({ id: admin.id, nickname: admin.nickname, username: admin.username }, '创建成功');
}
