import Router from '@koa/router';
import { list, create, remove } from '../controllers/commentController.js';
import { authMiddleware } from '../middleware/auth.js';
import { commentLimit } from '../middleware/rateLimit.js';

const router = new Router({ prefix: '/v1' });

router.get('/posts/:postId/comments', authMiddleware, list);
router.post('/posts/:postId/comments', authMiddleware, commentLimit, create);
router.delete('/comments/:id', authMiddleware, remove);

export default router;
