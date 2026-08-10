import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { mapCategory, slugify } from '../utils/transformers.js';

export const getCategories = asyncHandler(async (req, res) => {
  let q = supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (req.query.all !== 'true') q = q.eq('is_active', true);

  const { data } = await q;
  const categories = data || [];

  const { data: counts } = await supabase.from('products').select('category_id');
  const countMap = {};
  (counts || []).forEach((p) => {
    countMap[p.category_id] = (countMap[p.category_id] || 0) + 1;
  });

  res.json({
    success: true,
    categories: categories.map((c) => ({ ...mapCategory(c), productCount: countMap[c.id] || 0 })),
  });
});

export const getCategory = asyncHandler(async (req, res, next) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', req.params.slug)
    .maybeSingle();
  if (error || !data) return next(new AppError('Category not found.', 404));
  res.json({ success: true, category: mapCategory(data) });
});

export const createCategory = asyncHandler(async (req, res, next) => {
  let image = req.body.image || '';
  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file.buffer, { folder: 'shopsphere/categories' });
    if (uploaded) image = uploaded.url;
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: req.body.name,
      slug: slugify(req.body.name),
      description: req.body.description || '',
      image,
      is_active: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      sort_order: req.body.order ?? 0,
    })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  res.status(201).json({ success: true, category: mapCategory(data) });
});

export const updateCategory = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('categories')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Category not found.', 404));

  let image = req.body.image;
  if (req.file) {
    const uploaded = await uploadToCloudinary(req.file.buffer, { folder: 'shopsphere/categories' });
    if (uploaded) image = uploaded.url;
  }

  const patch = {};
  if (req.body.name !== undefined) {
    patch.name = req.body.name;
    patch.slug = slugify(req.body.name);
  }
  if (req.body.description !== undefined) patch.description = req.body.description;
  if (image !== undefined) patch.image = image;
  if (req.body.isActive !== undefined) patch.is_active = Boolean(req.body.isActive);
  if (req.body.order !== undefined) patch.sort_order = req.body.order;

  const { data, error } = await supabase
    .from('categories')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  res.json({ success: true, category: mapCategory(data) });
});

export const deleteCategory = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('categories')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Category not found.', 404));

  const { count } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', req.params.id);
  if (count > 0) {
    return next(
      new AppError(`Cannot delete: ${count} product(s) belong to this category. Reassign them first.`, 400)
    );
  }

  const { error } = await supabase.from('categories').delete().eq('id', req.params.id);
  if (error) return next(new AppError(error.message, 400));
  res.json({ success: true, message: 'Category deleted.' });
});
