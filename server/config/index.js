import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'campus-wall-secret-key-2024',
  jwtExpiresIn: '7d',
  baseUrl: process.env.BASE_URL || '',

  wechatAppId: process.env.WECHAT_APPID || '',
  wechatAppSecret: process.env.WECHAT_APPSECRET || '',
};
