import prisma from '../utils/prisma.js';
import { success, fail } from '../utils/response.js';

export async function toggle(ctx) {
  const { targetType, targetId } = ctx.request.body;
  const { id: userId, schoolId } = ctx.state.user;

  if (!['post', 'comment'].includes(targetType)) {
    ctx.body = fail('target_type 只能是 post 或 comment');
    return;
  }

  const existing = await prisma.like.findFirst({
    where: {
      userId,
      targetType,
      targetId: Number(targetId),
    },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });

    if (targetType === 'post') {
      await prisma.post.update({
        where: { id: Number(targetId) },
        data: { likeCount: { decrement: 1 } },
      });
    } else {
      await prisma.comment.update({
        where: { id: Number(targetId) },
        data: { likeCount: { decrement: 1 } },
      });
    }

    ctx.body = success({ liked: false }, '已取消点赞');
  } else {
    await prisma.like.create({
      data: {
        schoolId,
        userId,
        targetType,
        targetId: Number(targetId),
      },
    });

    let likeCount = 0;
    if (targetType === 'post') {
      const post = await prisma.post.update({
        where: { id: Number(targetId) },
        data: { likeCount: { increment: 1 } },
      });
      likeCount = post.likeCount;

      if (post.userId !== userId) {
        await prisma.notification.create({
          data: {
            schoolId,
            userId: post.userId,
            fromId: userId,
            type: 'like',
            postId: post.id,
          },
        });
      }
    } else {
      const comment = await prisma.comment.update({
        where: { id: Number(targetId) },
        data: { likeCount: { increment: 1 } },
      });
      likeCount = comment.likeCount;
    }

    ctx.body = success({ liked: true, likeCount }, '点赞成功');
  }
}
