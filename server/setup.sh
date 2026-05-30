#!/bin/bash
# ===================================
# 校园墙后端一键部署 (Ubuntu/Debian)
# 使用方法: bash setup.sh
# 前提: Node.js 18+ 和 MySQL 8+ 已安装
# ===================================
set -e

echo "================================="
echo "  校园墙后端部署开始"
echo "================================="

APP_DIR="/home/app/campus-wall/server"
mkdir -p $APP_DIR/logs $APP_DIR/uploads
cd $APP_DIR

echo "[1/4] 创建 .env 配置文件..."
echo "请手动创建 .env 文件，参考 .env.example"
echo "DATABASE_URL: MySQL 连接串"
echo "JWT_SECRET:  32位以上随机串"
echo "WECHAT_APPID: 小程序 AppID"
echo "WECHAT_APPSECRET: 小程序 AppSecret"

echo ""
echo "[2/4] 安装依赖..."
npm install
npx prisma generate
npx prisma migrate deploy
node seed.js

echo ""
echo "[3/4] 安装 PM2 并启动..."
npm install -g pm2
pm2 start ecosystem.config.json
pm2 save

echo ""
echo "[4/4] 构建管理后台前端..."
cd admin && npm install && npm run build

echo ""
echo "================================="
echo "  部署完成!"
echo "================================="
echo "API: http://你的IP:3000/v1"
echo "管理后台: http://你的IP:3000"
echo "管理: pm2 status"
echo "日志: pm2 logs campus-wall"
