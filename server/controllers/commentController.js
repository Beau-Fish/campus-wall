import prisma from '../utils/prisma.js';
import { success, fail, paginate } from '../utils/response.js';
import { check } from '../services/sensitiveFilter.js';

export async function list(ctx) {
  const { postId } = ctx.params;
  const { page = 1, pageSize = 20 } = ctx.query;
  const schoolId = ctx.state.user.schoolId;

  const where = {
    schoolId,
    postId: Number(postId),
    status: 1,
  };

  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, nickname: true, avatar: true } },
      },
    }),
    prisma.comment.count({ where }),
  ]);

  ctx.body = paginate(comments, total, Number(page), Number(pageSize));
}

export async function create(ctx) {
  const { postId } = ctx.params;
  const { content, parentId } = ctx.request.body;
  const { id: userId, schoolId } = ctx.state.user;

  if (!content || !content.trim()) {
    ctx.body = fail('评论内容不能为空');
    return;
  }

  // 敏感词检查
  // 检查是否被封禁
  const author = await prisma.user.findFirst({ where: { id: userId } });
  if (!author || author.status === 0) {
    ctx.body = fail('账号已被封禁，无法评论');
    return;
  }

  const result = check(content.trim());
  if (!result.ok) {
    ctx.body = fail('评论内容包含违规信息，请修改后重试');
    return;
  }

  const post = await prisma.post.findFirst({
    where: { id: Number(postId), schoolId, status: 'approved' },
  });

  if (!post) {
    ctx.body = fail('帖子不存在');
    return;
  }

  const comment = await prisma.comment.create({
    data: {
      schoolId,
      postId: Number(postId),
      userId,
      parentId: parentId ? Number(parentId) : null,
      content: content.trim(),
    },
    include: {
      user: { select: { id: true, nickname: true, avatar: true } },
    },
  });

  await prisma.post.update({
    where: { id: post.id },
    data: { commentCount: { increment: 1 } },
  });

  if (post.userId !== userId) {
    await prisma.notification.create({
      data: {
        schoolId,
        userId: post.userId,
        fromId: userId,
        type: 'comment',
        postId: post.id,
        commentId: comment.id,
      },
    });
  }

  ctx.body = success(comment, '评论成功');
}

export async function remove(ctx) {
  const { id } = ctx.params;
  const { id: userId, schoolId } = ctx.state.user;

  const comment = await prisma.comment.findFirst({
    where: { id: Number(id), schoolId, userId },
  });

  if (!comment) {
    ctx.body = fail('评论不存在或无权删除');
    return;
  }

  await prisma.comment.update({
    where: { id: comment.id },
    data: { status: 0 },
  });

  ctx.body = success(null, '删除成功');
}
