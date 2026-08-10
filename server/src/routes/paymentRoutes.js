import { Router } from 'express';
import {
  createRazorpayOrder,
  verifyPayment,
  paymentFailed,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyPayment);
router.post('/failed', paymentFailed);

export default router;
