import Router from '@koa/router';
import { list, getByCode } from '../controllers/schoolController.js';

const router = new Router({ prefix: '/v1/schools' });

router.get('/', list);
router.get('/by-code', getByCode);

export default router;
