const cooldowns = new Map();
const loginAttempts = new Map();

const POST_COOLDOWN = 30;
const COMMENT_COOLDOWN = 5;

function postLimit(ctx, next) {
  const userId = ctx.state.user?.id;
  if (!userId) return next();

  const lastTime = cooldowns.get('post_' + userId);
  const now = Date.now();

  if (lastTime && now - lastTime < POST_COOLDOWN * 1000) {
    const wait = Math.ceil((POST_COOLDOWN * 1000 - (now - lastTime)) / 1000);
    ctx.body = { code: -1, message: `操作太频繁，请${wait}秒后再试`, data: null };
    return;
  }

  cooldowns.set('post_' + userId, now);
  return next();
}

function commentLimit(ctx, next) {
  const userId = ctx.state.user?.id;
  if (!userId) return next();

  const lastTime = cooldowns.get('comment_' + userId);
  const now = Date.now();

  if (lastTime && now - lastTime < COMMENT_COOLDOWN * 1000) {
    const wait = Math.ceil((COMMENT_COOLDOWN * 1000 - (now - lastTime)) / 1000);
    ctx.body = { code: -1, message: `评论太快了，请${wait}秒后再试`, data: null };
    return;
  }

  cooldowns.set('comment_' + userId, now);
  return next();
}

function loginRateLimit(ctx, next) {
  const ip = ctx.ip || ctx.request.ip || 'unknown';
  const now = Date.now();
  const key = 'login_' + ip;
  const record = loginAttempts.get(key);

  if (record) {
    if (now - record.windowStart > 60000) {
      loginAttempts.set(key, { windowStart: now, count: 1 });
    } else if (record.count >= 5) {
      ctx.status = 429;
      const wait = Math.ceil((60000 - (now - record.windowStart)) / 1000);
      ctx.body = { code: -1, message: `登录尝试过多，请${wait}秒后再试`, data: null };
      return;
    } else {
      record.count++;
    }
  } else {
    loginAttempts.set(key, { windowStart: now, count: 1 });
  }

  return next();
}

function securityHeaders(ctx, next) {
  ctx.set('X-Content-Type-Options', 'nosniff');
  ctx.set('X-Frame-Options', 'DENY');
  ctx.set('X-XSS-Protection', '1; mode=block');
  ctx.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return next();
}

export { postLimit, commentLimit, loginRateLimit, securityHeaders };
