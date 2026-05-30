import Router from '@koa/router';
import { toggle } from '../controllers/likeController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = new Router({ prefix: '/v1/likes' });

router.post('/toggle', authMiddleware, toggle);

export default router;
