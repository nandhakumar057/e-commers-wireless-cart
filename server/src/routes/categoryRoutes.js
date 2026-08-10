import { Router } from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../utils/schemas.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategory);

router.post('/', protect, adminOnly, uploadSingle, validate(categorySchema), createCategory);
router.put('/:id', protect, adminOnly, uploadSingle, validate(categorySchema), updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
