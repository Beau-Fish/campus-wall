# 校园墙 SaaS 系统

> 多租户校园社区平台 — 支持多学校独立运营，含微信小程序端、管理后台、后端API

---

## 项目定位

一款面向高校的 SaaS 级校园墙（表白墙/树洞/失物招领）系统。一所学校 = 一个租户，数据完全隔离，管理员独立运营。

---

## 技术栈

| 层面 | 技术 |
|------|------|
| 小程序端 | 微信原生框架 (WXML/WXSS/JS) |
| 管理后台 | Vue 3 + Element Plus + Vite |
| 后端框架 | Koa2 (Node.js) |
| 数据库 | MySQL 8 + Prisma ORM |
| 鉴权 | JWT (jsonwebtoken) |
| 部署 | PM2 + Nginx |

---

## 项目结构

```
campus-wall/
├── miniprogram/           # 微信小程序端
│   ├── pages/             # 首页/帖子详情/发帖/我的/发现/消息/学校选择
│   ├── components/        # 帖子卡片/评论组件
│   └── utils/             # API 封装/登录鉴权
│
├── admin/                 # Vue3 管理后台
│   └── src/
│       ├── views/         # 数据概览/帖子审核/用户管理/举报/公告/设置
│       ├── api/           # Axios 封装
│       └── router/        # 路由 + 鉴权守卫
│
├── server/                # Koa2 后端
│   ├── controllers/       # 业务逻辑（认证/帖子/评论/点赞/管理）
│   ├── routes/            # API 路由
│   ├── middleware/        # JWT鉴权/角色控制/限流/安全头
│   ├── prisma/            # 数据库模型 + 迁移
│   └── services/          # 敏感词过滤
│
├── deploy.ps1             # Windows 一键部署脚本
└── README.md
```

---

## 核心功能

### 小程序端（学生用户）
- 邀请码加入对应学校
- 微信静默登录（wx.login → JWT）
- 帖子瀑布流浏览、分类筛选、关键词搜索
- 发帖（多图上传 + 分类标签 + 匿名 + 联系方式）
- 评论/点赞/收藏
- 消息通知中心
- 热门帖子轮播 + 榜单

### 管理后台（学校管理员）
- 数据仪表盘（用户数/帖子数/浏览量）
- 帖子审核（通过/拒绝，敏感词自动标记）
- 用户管理（封禁/解封/角色分配）
- 公告发布
- 举报处理
- 操作日志追溯
- 学校信息设置 + 密码管理

### 超级管理员
- 全局学校管理（创建/编辑/删除）
- 创建各学校管理员账号
- 跨学校数据概览

---

## 架构设计

```
微信小程序 ──→ https://domain.com/v1 ──→ Koa2 API 服务器 ──→ MySQL 8
                                              │
管理后台 ────→ https://domain.com     ─────────┘
                                              │
                                          Prisma ORM
                                          (多租户 school_id 隔离)
```

### 多租户数据隔离
所有表携带 `school_id` 字段，查询强制 WHERE school_id=xxx，中间件自动注入租户上下文。

### 权限模型
| 角色 | 权限范围 |
|------|---------|
| user | 本校浏览/发帖/评论/点赞 |
| admin | 本校帖子审核/用户管理/公告 |
| super_admin | 全局学校创建/管理员分配 |

### 安全措施
- JWT 无状态鉴权，过期自动失效
- 登录接口 IP 限流（每分钟 5 次）
- 安全响应头（CSP/X-Frame/防嗅探）
- 敏感词过滤服务
- 密码 bcrypt 哈希存储

---

## 快速启动

```bash
# 1. 后端
cd server
cp .env.example .env   # 填写数据库和微信配置
npm install
npx prisma migrate dev
node seed.js
npm start

# 2. 管理后台（开发模式）
cd admin
npm install
npm run dev

# 3. 管理后台（生产）
npm run build
# 将 dist/ 部署到 server/admin/
```

---

## 数据库模型

```
School ──┬── User ──┬── Post ──┬── Comment
         │          │          └── Like
         │          └── Report
         ├── Announcement
         └── AuditLog
```

- 用户支持多角色（user/admin/super_admin）
- 帖子含审核状态机（pending → approved/rejected）
- 点赞冗余计数字段，避免 COUNT JOIN
- 操作日志自动记录关键管理操作

---

## 待扩展

- [ ] 腾讯云内容安全审核接入
- [ ] Redis 热点缓存
- [ ] 图片 CDN 加速
- [ ] WebSocket 实时通知
- [ ] 数据导出/报表

---

## License

MIT
