import prisma from '../utils/prisma.js';
import { success, fail } from '../utils/response.js';
export async function list(ctx) {
  const schools = await prisma.school.findMany({ where: { status: 1 } });
  ctx.body = success(schools);
}
export async function getByCode(ctx) {
  const { code } = ctx.query;
  if (!code) { ctx.body = fail('缺少code'); return; }
  const school = await prisma.school.findFirst({ where: { code, status: 1 }, select: { id: true, name: true, code: true, logo: true, config: true } });
  if (!school) { ctx.body = fail('邀请码无效'); return; }
  ctx.body = success(school);
}
