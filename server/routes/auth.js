import Router from '@koa/router';
import { login } from '../controllers/authController.js';

const router = new Router({ prefix: '/v1/auth' });

router.post('/login', login);

export default router;
