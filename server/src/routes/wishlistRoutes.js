import { Router } from 'express';
import {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
  moveToCart,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', getWishlist);
router.post('/', toggleWishlist);
router.delete('/:id', removeFromWishlist);
router.post('/:id/move-to-cart', moveToCart);

export default router;
