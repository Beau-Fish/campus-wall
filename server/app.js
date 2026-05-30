import Koa from 'koa';
import { koaBody } from 'koa-body';
import cors from '@koa/cors';
import serve from 'koa-static';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import { securityHeaders } from './middleware/rateLimit.js';

import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import commentRoutes from './routes/comments.js';
import likeRoutes from './routes/likes.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import schoolRoutes from './routes/school.js';
import notificationRoutes from './routes/notifications.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = new Koa();
const adminDir = path.join(__dirname, 'admin');
const indexHtml = path.join(adminDir, 'index.html');

app.use(securityHeaders);
app.use(cors());
app.use(koaBody({
  multipart: true,
  formidable: {
    uploadDir: path.join(__dirname, 'uploads'),
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024,
  },
}));
app.use(serve(path.join(__dirname, 'uploads')));

app.use(authRoutes.routes());
app.use(postRoutes.routes());
app.use(commentRoutes.routes());
app.use(likeRoutes.routes());
app.use(adminRoutes.routes());
app.use(uploadRoutes.routes());
app.use(schoolRoutes.routes());
app.use(notificationRoutes.routes());

app.use(serve(adminDir));

app.use((ctx) => {
  if (ctx.method === 'GET' && !ctx.path.startsWith('/v1') && !ctx.path.startsWith('/uploads')) {
    ctx.type = 'html';
    ctx.body = fs.readFileSync(indexHtml);
  }
});

app.listen(config.port, () => {
  console.log(`校园墙服务已启动 → http://localhost:${config.port}`);
});
