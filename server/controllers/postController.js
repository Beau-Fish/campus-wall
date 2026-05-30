import prisma from '../utils/prisma.js';
import { success, fail, paginate } from '../utils/response.js';
import { check } from '../services/sensitiveFilter.js';

export async function list(ctx) {
  const { page = 1, pageSize = 20, category, sort = 'new', keyword, my } = ctx.query;
  const schoolId = ctx.state.user.schoolId;
  const userId = ctx.state.user.id;

  const where = {
    schoolId,
    ...(my === '1' ? { userId } : { status: 'approved' }),
    ...(category ? { category } : {}),
    ...(keyword ? { content: { contains: keyword } } : {}),
  };

  const orderBy = sort === 'hot'
    ? [{ likeCount: 'desc' }, { createdAt: 'desc' }]
    : { createdAt: 'desc' };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy,
      include: {
        author: { select: { id: true, nickname: true, avatar: true } },
      },
    }),
    prisma.post.count({ where }),
  ]);

  const result = posts.map((post) => {
    if (post.isAnonymous) {
      post.author = { id: 0, nickname: '匿名用户', avatar: null };
    }
    return post;
  });

  ctx.body = paginate(result, total, Number(page), Number(pageSize));
}

export async function detail(ctx) {
  const { id } = ctx.params;
  const schoolId = ctx.state.user.schoolId;

  const post = await prisma.post.findFirst({
    where: { id: Number(id), schoolId },
    include: {
      author: { select: { id: true, nickname: true, avatar: true } },
    },
  });

  if (!post) {
    ctx.body = fail('帖子不存在');
    return;
  }

  if (post.isAnonymous) {
    post.author = { id: 0, nickname: '匿名用户', avatar: null };
  }

  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  });

  ctx.body = success(post);
}

export async function create(ctx) {
  const { content, images, category, isAnonymous } = ctx.request.body;
  const { id: userId, schoolId } = ctx.state.user;

  if (!content || !content.trim()) {
    ctx.body = fail('内容不能为空');
    return;
  }

  // 检查是否被封禁
  const author = await prisma.user.findFirst({ where: { id: userId } });
  if (!author || author.status === 0) {
    ctx.body = fail('账号已被封禁，无法发帖');
    return;
  }

  const result = check(content.trim());
  const status = result.ok ? 'approved' : 'pending';

  const post = await prisma.post.create({
    data: {
      schoolId,
      userId,
      content: content.trim(),
      images: images || [],
      category: category || '日常投稿',
      isAnonymous: isAnonymous ? 1 : 0,
      status,
    },
  });

  ctx.body = success(post, status === 'approved' ? '发布成功' : '内容需审核后显示');
}

export async function remove(ctx) {
  const { id } = ctx.params;
  const { id: userId, schoolId } = ctx.state.user;

  const post = await prisma.post.findFirst({
    where: { id: Number(id), schoolId, userId },
  });

  if (!post) {
    ctx.body = fail('帖子不存在或无权删除');
    return;
  }

  await prisma.post.update({
    where: { id: post.id },
    data: { status: 'deleted' },
  });

  ctx.body = success(null, '删除成功');
}
