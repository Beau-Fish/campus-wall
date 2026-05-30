import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { fail } from '../utils/response.js';

export function authMiddleware(ctx, next) {
  const token = ctx.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    ctx.status = 401;
    ctx.body = fail('请先登录');
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    ctx.state.user = decoded;
    return next();
  } catch (err) {
    ctx.status = 401;
    ctx.body = fail('登录已过期，请重新登录');
  }
}

export function adminMiddleware(ctx, next) {
  const role = ctx.state.user?.role;
  if (role !== 'admin' && role !== 'super_admin') {
    ctx.status = 403;
    ctx.body = fail('无权限访问');
    return;
  }
  return next();
}

export function superAdminMiddleware(ctx, next) {
  if (ctx.state.user?.role !== 'super_admin') {
    ctx.status = 403;
    ctx.body = fail('需要超级管理员权限');
    return;
  }
  return next();
}
