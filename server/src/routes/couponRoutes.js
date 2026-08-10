import { Router } from 'express';
import {
  getCoupons,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { couponSchema } from '../utils/schemas.js';

const router = Router();

// Public validate (logged-in users)
router.post('/validate', protect, validateCoupon);

// Admin
router.get('/', protect, adminOnly, getCoupons);
router.post('/', protect, adminOnly, validate(couponSchema), createCoupon);
router.put('/:id', protect, adminOnly, validate(couponSchema), updateCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

export default router;
