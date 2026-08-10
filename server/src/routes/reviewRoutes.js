import { Router } from 'express';
import {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
  moderateReviews,
  toggleReviewApproval,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../utils/schemas.js';

const router = Router();

// Public
router.get('/product/:productId', getProductReviews);

// Customer
router.post('/', protect, validate(reviewSchema), createReview);
router.put('/:id', protect, validate(reviewSchema), updateReview);
router.delete('/:id', protect, deleteReview);

// Admin moderation
router.get('/admin/all', protect, adminOnly, moderateReviews);
router.patch('/:id/moderate', protect, adminOnly, toggleReviewApproval);

export default router;
