import { Router } from 'express';
import {
  getDashboardStats,
  getAnalytics,
  getUsers,
  updateUserStatus,
  getDashboardExtras,
  adminOverview,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/dashboard/extras', getDashboardExtras);
router.get('/analytics', getAnalytics);
router.get('/overview', adminOverview);
router.get('/users', getUsers);
router.put('/users/:id', updateUserStatus);

export default router;
