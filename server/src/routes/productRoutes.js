import { Router } from 'express';
import {
  getProducts,
  getProduct,
  getRelatedProducts,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getFilterMeta,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { productSchema } from '../utils/schemas.js';
import { uploadMultiple } from '../middleware/upload.js';

const router = Router();

// Multipart forms send JSON-ish fields (specifications, variants) as strings.
// Re-hydrate them before zod validation.
const parseJsonFields = (req, res, next) => {
  if (!req.body) return next();
  for (const field of ['specifications', 'variants']) {
    const value = req.body[field];
    if (typeof value !== 'string') continue;
    if (!value.trim()) {
      // Empty optional field → sensible default
      req.body[field] = field === 'variants' ? [] : {};
      continue;
    }
    try {
      req.body[field] = JSON.parse(value);
    } catch {
      // leave as-is — zod will produce a friendly validation error
    }
  }
  next();
};

// Public
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/filters/meta', getFilterMeta);
router.get('/related/:id', getRelatedProducts);
router.get('/:id', getProduct);

// Admin
router.post('/', protect, adminOnly, uploadMultiple, parseJsonFields, validate(productSchema), createProduct);
router.put('/:id', protect, adminOnly, uploadMultiple, parseJsonFields, validate(productSchema), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.patch('/:id/stock', protect, adminOnly, updateStock);

export default router;
