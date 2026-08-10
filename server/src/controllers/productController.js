import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { mapProduct, mapCategory, slugify } from '../utils/transformers.js';

const UUID_RE = /^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$/;

// Accepts category ids or names (the client sends names) → returns ids
const resolveCategoryIds = async (category) => {
  if (!category) return null;
  const cats = Array.isArray(category) ? category : [category];
  const ids = new Set();
  const names = [];
  for (const c of cats) {
    if (UUID_RE.test(c)) ids.add(c);
    else names.push(c);
  }
  if (names.length) {
    const { data } = await supabase.from('categories').select('id').in('name', names);
    (data || []).forEach((r) => ids.add(r.id));
  }
  return ids.size ? [...ids] : null;
};

const attachCategories = async (rows) => {
  if (!rows.length) return [];
  const ids = [...new Set(rows.map((r) => r.category_id).filter(Boolean))];
  const { data: cats } = ids.length
    ? await supabase.from('categories').select('*').in('id', ids)
    : { data: [] };
  const map = Object.fromEntries((cats || []).map((c) => [c.id, c]));
  return rows.map((r) => mapProduct(r, map[r.category_id]));
};

const sortMap = {
  'price-asc': ['price', true],
  'price-desc': ['price', false],
  rating: ['rating', false],
  'best-selling': ['sold_count', false],
  newest: ['created_at', false],
  name: ['name', true],
  relevance: ['rating', false],
};

// ---------------------------------------------------------------- GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(48, parseInt(req.query.limit) || 12);
  const from = (page - 1) * limit;

  let q = supabase.from('products').select('*', { count: 'exact' });

  // Search — composed with all other filters (each filter adds an AND condition).
  // Strip characters that would break the PostgREST or() filter syntax.
  // Note: PostgREST doesn't allow casts (col::text) inside or() trees, so tags
  // are matched via name/brand/description only.
  if (req.query.search) {
    const s = String(req.query.search).replace(/[,%()']/g, ' ').trim();
    if (s) {
      q = q.or(`name.ilike.%${s}%,brand.ilike.%${s}%,description.ilike.%${s}%`);
    }
  }

  const categoryIds = await resolveCategoryIds(req.query.category);
  if (categoryIds?.length) q = q.in('category_id', categoryIds);
  if (req.query.brand) q = q.ilike('brand', `%${req.query.brand}%`);
  if (req.query.minRating) q = q.gte('rating', Number(req.query.minRating));
  if (req.query.inStock === 'true') q = q.gt('stock', 0);
  if (req.query.featured === 'true') q = q.eq('is_featured', true);

  // Price filter — matches the discount price when a sale is set, else the regular price
  const min = req.query.minPrice ? Number(req.query.minPrice) : null;
  const max = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  if (min != null || max != null) {
    const regular = [];
    const discounted = [];
    if (min != null) {
      regular.push(`price.gte.${min}`);
      discounted.push(`discount_price.gte.${min}`);
    }
    if (max != null) {
      regular.push(`price.lte.${max}`);
      discounted.push(`discount_price.lte.${max}`);
    }
    q = q.or(
      `and(discount_price.is.null,${regular.join(',')}),and(discount_price.not.is.null,${discounted.join(',')})`
    );
  }

  if (req.query.includeInactive !== 'true') q = q.eq('is_active', true);

  const [sortCol, ascending] = sortMap[req.query.sort] || sortMap.relevance;
  q = q.order(sortCol, { ascending });
  q = q.range(from, from + limit - 1);

  const { data, count, error } = await q;
  if (error) throw error;

  const products = await attachCategories(data || []);

  const { data: brandRows } = await supabase
    .from('products')
    .select('brand')
    .eq('is_active', true)
    .not('brand', 'is', null);
  const brands = [...new Set((brandRows || []).map((b) => b.brand).filter(Boolean))].sort();

  res.json({
    success: true,
    products,
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit),
    },
    filters: { brands },
  });
});

// ---------------------------------------------------------------- GET /api/products/:id
export const getProduct = asyncHandler(async (req, res, next) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (error || !data) return next(new AppError('Product not found.', 404));
  if (!data.is_active && req.user?.role !== 'admin') {
    return next(new AppError('Product not found.', 404));
  }
  const product = await attachCategories([data]);
  res.json({ success: true, product: product[0] });
});

// ---------------------------------------------------------------- GET /api/products/related/:id
export const getRelatedProducts = asyncHandler(async (req, res, next) => {
  const { data: product } = await supabase
    .from('products')
    .select('category_id')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!product) return next(new AppError('Product not found.', 404));

  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('category_id', product.category_id)
    .eq('is_active', true)
    .neq('id', req.params.id)
    .limit(4);
  res.json({ success: true, products: await attachCategories(data || []) });
});

// ---------------------------------------------------------------- GET /api/products/featured
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .eq('is_active', true)
    .limit(8);
  res.json({ success: true, products: await attachCategories(data || []) });
});

// ---------------------------------------------------------------- POST /api/products (admin)
export const createProduct = asyncHandler(async (req, res, next) => {
  const data = { ...req.body };
  const { name, price, discountPrice } = data;

  if (data.discountPrice === '' || data.discountPrice == null) delete data.discountPrice;
  if (discountPrice != null && discountPrice >= price) {
    return next(new AppError('Discount price must be less than the regular price.', 400));
  }

  let uploadedUrls = [];
  if (req.files?.length) {
    for (const file of req.files) {
      const uploaded = await uploadToCloudinary(file.buffer, { folder: 'shopsphere/products' });
      if (uploaded) uploadedUrls.push(uploaded.url);
    }
  }
  const urlImages = Array.isArray(data.images) ? data.images : [];
  const images = [...uploadedUrls, ...urlImages].filter(Boolean);

  const { data: created, error } = await supabase
    .from('products')
    .insert({
      name: data.name,
      slug: slugify(data.name),
      description: data.description,
      category_id: data.category,
      brand: data.brand || 'Generic',
      price: data.price,
      discount_price: data.discountPrice ?? null,
      stock: data.stock ?? 0,
      sku: data.sku || null,
      images,
      specifications: data.specifications || {},
      variants: data.variants || [],
      is_featured: Boolean(data.isFeatured),
      is_active: data.isActive !== undefined ? Boolean(data.isActive) : true,
      tags: data.tags || [],
    })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  res.status(201).json({ success: true, product: (await attachCategories([created]))[0] });
});

// ---------------------------------------------------------------- PUT /api/products/:id (admin)
export const updateProduct = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Product not found.', 404));

  const data = { ...req.body };
  if (data.discountPrice === '' || data.discountPrice == null) delete data.discountPrice;
  if (data.discountPrice != null && data.discountPrice >= (data.price ?? Number(existing.price))) {
    return next(new AppError('Discount price must be less than the regular price.', 400));
  }

  let uploadedUrls = [];
  if (req.files?.length) {
    for (const file of req.files) {
      const uploaded = await uploadToCloudinary(file.buffer, { folder: 'shopsphere/products' });
      if (uploaded) uploadedUrls.push(uploaded.url);
    }
  }
  const urlImages = Array.isArray(data.images) ? data.images : [];
  let images;
  if (urlImages.length || uploadedUrls.length) images = [...uploadedUrls, ...urlImages].filter(Boolean);

  const patch = {};
  if (data.name !== undefined) {
    patch.name = data.name;
    patch.slug = slugify(data.name);
  }
  if (data.description !== undefined) patch.description = data.description;
  if (data.category !== undefined) patch.category_id = data.category;
  if (data.brand !== undefined) patch.brand = data.brand;
  if (data.price !== undefined) patch.price = data.price;
  if (data.discountPrice !== undefined) patch.discount_price = data.discountPrice ?? null;
  if (data.stock !== undefined) patch.stock = data.stock;
  if (data.sku !== undefined) patch.sku = data.sku || null;
  if (images !== undefined) patch.images = images;
  if (data.specifications !== undefined) patch.specifications = data.specifications || {};
  if (data.variants !== undefined) patch.variants = data.variants || [];
  if (data.isFeatured !== undefined) patch.is_featured = Boolean(data.isFeatured);
  if (data.isActive !== undefined) patch.is_active = Boolean(data.isActive);
  if (data.tags !== undefined) patch.tags = data.tags || [];

  if (Object.keys(patch).length) {
    const { data: updated, error } = await supabase
      .from('products')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .single();
    if (error) return next(new AppError(error.message, 400));
    return res.json({ success: true, product: (await attachCategories([updated]))[0] });
  }

  res.json({ success: true, product: (await attachCategories([existing]))[0] });
});

// ---------------------------------------------------------------- DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('products')
    .select('id')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Product not found.', 404));

  const { error } = await supabase.from('products').delete().eq('id', req.params.id);
  if (error) return next(new AppError(error.message, 400));
  res.json({ success: true, message: 'Product deleted.' });
});

// ---------------------------------------------------------------- PATCH /api/products/:id/stock (admin)
export const updateStock = asyncHandler(async (req, res, next) => {
  const { quantity, operation } = req.body; // operation: "set" | "add" | "reduce"
  const { data: product } = await supabase
    .from('products')
    .select('id, stock')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!product) return next(new AppError('Product not found.', 404));
  if (quantity == null || Number.isNaN(Number(quantity))) {
    return next(new AppError('Valid quantity is required.', 400));
  }

  const qty = Number(quantity);
  let newStock = product.stock;
  if (operation === 'add') newStock += qty;
  else if (operation === 'reduce') newStock = Math.max(0, product.stock - qty);
  else newStock = qty;

  const { data, error } = await supabase
    .from('products')
    .update({ stock: newStock })
    .eq('id', req.params.id)
    .select('stock')
    .single();
  if (error) return next(new AppError(error.message, 400));

  res.json({ success: true, stock: data.stock, lowStock: data.stock <= 5 });
});

// ---------------------------------------------------------------- GET /api/products/filters/meta
export const getFilterMeta = asyncHandler(async (req, res) => {
  const [brandsRes, catsRes, countsRes] = await Promise.all([
    supabase.from('products').select('brand').eq('is_active', true),
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.from('products').select('category_id').eq('is_active', true),
  ]);

  const brands = [...new Set((brandsRes.data || []).map((b) => b.brand).filter(Boolean))].sort();
  const countMap = {};
  (countsRes.data || []).forEach((p) => {
    countMap[p.category_id] = (countMap[p.category_id] || 0) + 1;
  });

  res.json({
    success: true,
    brands,
    categories: (catsRes.data || []).map((c) => ({ ...mapCategory(c), productCount: countMap[c.id] || 0 })),
  });
});
