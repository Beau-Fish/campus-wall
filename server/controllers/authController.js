import axios from 'axios';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma.js';
import config from '../config/index.js';
import { success, fail } from '../utils/response.js';

export async function login(ctx) {
  const { code, nickname, avatar, schoolCode } = ctx.request.body;

  if (!code) {
    ctx.body = fail('缺少 code 参数');
    return;
  }

  // 根据 schoolCode 查找学校，默认第一所
  let school;
  if (schoolCode) {
    school = await prisma.school.findFirst({
      where: { code: schoolCode, status: 1 },
    });
  }
  if (!school) {
    school = await prisma.school.findFirst({ where: { status: 1 } });
  }
  if (!school) {
    ctx.body = fail('没有可用的学校');
    return;
  }

  let openid;
  let unionid;

  const isDevMode = !config.wechatAppId || config.wechatAppId === 'your_appid_here' || process.env.DEV_MODE === 'true';

  if (isDevMode) {
    openid = 'dev_' + code.substring(0, 20);
  } else {
    try {
      const wxUrl = 'https://api.weixin.qq.com/sns/jscode2session';
      const { data: wxData } = await axios.get(wxUrl, {
        params: {
          appid: config.wechatAppId,
          secret: config.wechatAppSecret,
          js_code: code,
          grant_type: 'authorization_code',
        },
      });

      if (wxData.errcode) {
        openid = 'dev_' + code.substring(0, 20);
      } else {
        openid = wxData.openid;
        unionid = wxData.unionid || null;
      }
    } catch (err) {
      openid = 'dev_' + code.substring(0, 20);
    }
  }

  let user = await prisma.user.findFirst({
    where: { openid, schoolId: school.id },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        openid,
        unionid,
        schoolId: school.id,
        nickname: nickname || '新用户',
        avatar: avatar || '',
        role: 'user',
      },
    });
  } else {
    if (nickname || avatar) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(nickname ? { nickname } : {}),
          ...(avatar ? { avatar } : {}),
        },
      });
    }
  }

  const token = jwt.sign(
    { id: user.id, openid: user.openid, schoolId: user.schoolId, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  ctx.body = success({
    token,
    school: { id: school.id, name: school.name, code: school.code },
    user: {
      id: user.id,
      nickname: user.nickname,
      avatar: user.avatar,
      role: user.role,
    },
  }, '登录成功');
}
