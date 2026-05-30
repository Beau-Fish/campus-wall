import Router from '@koa/router';
import { list, detail, create, remove } from '../controllers/postController.js';
import { authMiddleware } from '../middleware/auth.js';
import { postLimit } from '../middleware/rateLimit.js';

const router = new Router({ prefix: '/v1/posts' });

router.get('/', authMiddleware, list);
router.get('/:id', authMiddleware, detail);
router.post('/', authMiddleware, postLimit, create);
router.delete('/:id', authMiddleware, remove);

export default router;
