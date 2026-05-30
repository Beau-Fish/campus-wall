import Router from '@koa/router';
import { list, readAll } from '../controllers/notificationController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = new Router({ prefix: '/v1/notifications' });

router.get('/', authMiddleware, list);
router.put('/read-all', authMiddleware, readAll);

export default router;
