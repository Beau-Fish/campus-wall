#!/bin/bash
# ===================================
# 校园墙后端一键部署脚本
# 适用：Ubuntu 20.04+ / CentOS 7+
# ===================================

set -e

echo "=== 校园墙后端部署 ==="

# 1. 安装 Node.js 18+
if ! command -v node &> /dev/null; then
  echo ">> 安装 Node.js 18..."
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo bash -
  sudo apt-get install -y nodejs
fi

echo "Node $(node -v)"

# 2. 安装 MySQL（如果没有）
if ! command -v mysql &> /dev/null; then
  echo ">> 安装 MySQL..."
  sudo apt-get install -y mysql-server
  sudo systemctl start mysql
  sudo systemctl enable mysql
fi

# 3. 创建数据库
echo ">> 创建数据库..."
sudo mysql -e "CREATE DATABASE IF NOT EXISTS campus_wall CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 4. 创建应用目录
APP_DIR="/home/app/campus-wall/server"
sudo mkdir -p $APP_DIR/logs

# 5. 从当前目录复制代码（你先把整个 server 文件夹传上去）
echo ">> 安装依赖..."
npm install --production

# 6. 初始化数据库
echo ">> 初始化数据库..."
npx prisma migrate deploy
npx prisma generate

# 7. 导入种子数据
echo ">> 导入种子数据..."
node seed.js

# 8. 安装 PM2
if ! command -v pm2 &> /dev/null; then
  echo ">> 安装 PM2..."
  sudo npm install -g pm2
fi

# 9. 启动服务
echo ">> 启动服务..."
pm2 start ecosystem.config.json
pm2 save
pm2 startup

echo ""
echo "=== 部署完成 ==="
echo "API 地址: http://你的服务器IP:3000"
echo "查看日志: pm2 logs campus-wall"
echo "查看状态: pm2 status"
