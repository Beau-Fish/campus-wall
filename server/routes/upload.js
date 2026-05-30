import Router from '@koa/router';
import { upload } from '../controllers/uploadController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = new Router({ prefix: '/v1' });

router.post('/upload', authMiddleware, upload);

export default router;
