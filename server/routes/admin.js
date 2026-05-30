import Router from '@koa/router';
import { adminLogin, auditPosts, audit, stats, userList, banUser, deletePost, schoolList, createSchool, updateSchool, deleteSchool, setUserRole, listAnnouncements, createAnnouncement, deleteAnnouncement, listReports, handleReport, listLogs, updateSchoolSettings, getSchoolSettings, setPassword, createAdmin } from '../controllers/adminController.js';
import { authMiddleware, adminMiddleware, superAdminMiddleware } from '../middleware/auth.js';
import { loginRateLimit } from '../middleware/rateLimit.js';

const router = new Router({ prefix: '/v1/admin' });

router.post('/login', loginRateLimit, adminLogin);

router.get('/posts', authMiddleware, adminMiddleware, auditPosts);
router.put('/posts/:id/audit', authMiddleware, adminMiddleware, audit);
router.delete('/posts/:id', authMiddleware, adminMiddleware, deletePost);

router.get('/stats', authMiddleware, adminMiddleware, stats);
router.get('/users', authMiddleware, adminMiddleware, userList);
router.put('/users/:id/ban', authMiddleware, adminMiddleware, banUser);

router.get('/announcements', authMiddleware, adminMiddleware, listAnnouncements);
router.post('/announcements', authMiddleware, adminMiddleware, createAnnouncement);
router.delete('/announcements/:id', authMiddleware, adminMiddleware, deleteAnnouncement);

router.get('/reports', authMiddleware, adminMiddleware, listReports);
router.put('/reports/:id', authMiddleware, adminMiddleware, handleReport);

router.get('/logs', authMiddleware, adminMiddleware, listLogs);

router.get('/school-settings', authMiddleware, adminMiddleware, getSchoolSettings);
router.put('/school-settings', authMiddleware, adminMiddleware, updateSchoolSettings);
router.put('/password', authMiddleware, adminMiddleware, setPassword);
router.post('/create-admin', authMiddleware, adminMiddleware, createAdmin);

router.get('/schools', authMiddleware, superAdminMiddleware, schoolList);
router.post('/schools', authMiddleware, superAdminMiddleware, createSchool);
router.put('/schools/:id', authMiddleware, superAdminMiddleware, updateSchool);
router.delete('/schools/:id', authMiddleware, superAdminMiddleware, deleteSchool);
router.put('/users/:id/role', authMiddleware, superAdminMiddleware, setUserRole);

export default router;
