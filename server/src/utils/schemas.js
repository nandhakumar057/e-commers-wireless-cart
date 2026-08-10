import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().email('Please provide a valid email'),
  mobile: z.string().regex(/^[+]?[\d\s-]{8,15}$/, 'Please provide a valid mobile number'),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().email('Please provide a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const productSchema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().min(10),
  category: z.string().min(1),
  brand: z.string().optional().default(''),
  price: z.coerce.number().positive('Price must be positive'),
  discountPrice: z.coerce.number().nonnegative().optional().nullable(),
  stock: z.coerce.number().int().nonnegative().optional().default(0),
  sku: z.string().optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  images: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  specifications: z.record(z.string(), z.string()).optional().default({}),
  variants: z
    .array(z.object({
      name: z.string(),
      value: z.string(),
      priceAdjustment: z.coerce.number().optional().default(0),
      stockAdjustment: z.coerce.number().optional().default(0),
      sku: z.string().optional().default(''),
    }))
    .optional()
    .default([]),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(60),
  description: z.string().optional().default(''),
  image: z.string().optional().default(''),
  isActive: z.boolean().optional().default(true),
  order: z.coerce.number().int().optional().default(0),
});

export const couponSchema = z.object({
  code: z.string().min(3).max(20).transform((v) => v.toUpperCase()),
  discountType: z.enum(['percent', 'fixed']).default('percent'),
  discountValue: z.coerce.number().positive(),
  minOrder: z.coerce.number().nonnegative().optional().default(0),
  maxDiscount: z.coerce.number().nonnegative().optional().default(0),
  expiryDate: z.string().min(1, 'Expiry date is required'),
  usageLimit: z.coerce.number().int().nonnegative().optional().default(0),
  isActive: z.boolean().optional().default(true),
  description: z.string().optional().default(''),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  comment: z.string().min(5).max(1000),
});

export const addressSchema = z.object({
  fullName: z.string().min(2),
  mobile: z.string().regex(/^[+]?[\d\s-]{8,15}$/),
  line1: z.string().min(3),
  line2: z.string().optional().default(''),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().optional().default('India'),
  postalCode: z.string().min(3),
  label: z.string().optional().default('Home'),
  isDefault: z.boolean().optional().default(false),
});
