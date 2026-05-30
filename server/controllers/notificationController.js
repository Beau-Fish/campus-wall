import prisma from '../utils/prisma.js';
import { success, paginate } from '../utils/response.js';

export async function list(ctx) {
  const { page = 1, pageSize = 20 } = ctx.query;
  const userId = ctx.state.user.id;
  const schoolId = ctx.state.user.schoolId;

  const where = { schoolId, userId };

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      include: {
        from: { select: { id: true, nickname: true, avatar: true } },
      },
    }),
    prisma.notification.count({ where }),
  ]);

  const unread = await prisma.notification.count({
    where: { schoolId, userId, isRead: 0 },
  });

  ctx.body = paginate(notifications, total, Number(page), Number(pageSize), { unread });
}

export async function readAll(ctx) {
  const userId = ctx.state.user.id;
  const schoolId = ctx.state.user.schoolId;

  await prisma.notification.updateMany({
    where: { schoolId, userId, isRead: 0 },
    data: { isRead: 1 },
  });

  ctx.body = success(null, '已全部标为已读');
}
