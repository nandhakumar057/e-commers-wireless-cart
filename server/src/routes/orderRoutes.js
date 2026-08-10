import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getOrders,
  updateOrderStatus,
  getInvoice,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect);

// Customer
router.post('/', createOrder);
router.get('/mine', getMyOrders);
router.get('/:id/invoice', getInvoice);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);

// Admin
router.get('/', adminOnly, getOrders);
router.put('/:id/status', adminOnly, updateOrderStatus);

export default router;
