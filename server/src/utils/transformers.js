// ---------- Shared constants (mirror client/src/utils/helpers.js) ----------
export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export const TAX_RATE = 0.05; // 5% GST
export const SHIPPING_FEE = 49;
export const FREE_SHIPPING_ABOVE = 999;

export const calcShipping = (subtotal) =>
  subtotal >= FREE_SHIPPING_ABOVE || subtotal === 0 ? 0 : SHIPPING_FEE;

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ---------- Coupon helpers ----------
export const couponValidation = (c, subtotal) => {
  if (!c.is_active) return { valid: false, reason: 'This coupon is no longer active.' };
  if (new Date(c.expiry_date) < new Date()) return { valid: false, reason: 'This coupon has expired.' };
  if (c.usage_limit > 0 && c.used_count >= c.usage_limit)
    return { valid: false, reason: 'This coupon has reached its usage limit.' };
  if (subtotal < Number(c.min_order))
    return {
      valid: false,
      reason: `Minimum order of ₹${Number(c.min_order).toLocaleString('en-IN')} required for this coupon.`,
    };
  return { valid: true };
};

export const couponDiscount = (c, subtotal) => {
  let discount = c.discount_type === 'percent' ? (subtotal * Number(c.discount_value)) / 100 : Number(c.discount_value);
  if (Number(c.max_discount) > 0) discount = Math.min(discount, Number(c.max_discount));
  return Math.min(discount, subtotal);
};

// ---------- Mappers: DB rows → camelCase API payloads (client contract unchanged) ----------
export const mapUser = (r) =>
  r && {
    _id: r.id,
    name: r.name,
    email: r.email,
    mobile: r.mobile,
    role: r.role,
    avatar: r.avatar || '',
    addresses: r.default_address_id ? [r.default_address_id] : [],
    defaultAddress: r.default_address_id || null,
    createdAt: r.created_at,
  };

export const mapCategory = (r) =>
  r && {
    _id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description || '',
    image: r.image || '',
    isActive: r.is_active,
    order: r.sort_order || 0,
    productCount: r.product_count || 0,
    createdAt: r.created_at,
  };

export const mapProduct = (r, categoryRow = null) => {
  if (!r) return null;
  const price = Number(r.price);
  const discountPrice = r.discount_price != null ? Number(r.discount_price) : null;
  const finalPrice = discountPrice != null && discountPrice < price ? discountPrice : price;
  return {
    _id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description,
    category: categoryRow ? { _id: categoryRow.id, name: categoryRow.name, slug: categoryRow.slug } : null,
    categoryId: r.category_id,
    brand: r.brand || 'Generic',
    price,
    discountPrice,
    finalPrice,
    discountPercent: discountPrice != null && discountPrice < price ? Math.round(((price - discountPrice) / price) * 100) : 0,
    inStock: r.stock > 0,
    stock: r.stock,
    sku: r.sku || '',
    images: r.images || [],
    specifications: r.specifications || {},
    variants: r.variants || [],
    rating: Number(r.rating || 0),
    numReviews: r.num_reviews || 0,
    isFeatured: r.is_featured,
    isActive: r.is_active,
    tags: r.tags || [],
    soldCount: r.sold_count || 0,
    createdAt: r.created_at,
  };
};

export const mapOrder = (r, userRow = null) => {
  if (!r) return null;
  return {
    _id: r.id,
    orderNumber: r.order_number,
    user: userRow
      ? { _id: userRow.id, name: userRow.name, email: userRow.email, mobile: userRow.mobile }
      : r.user_id,
    items: r.items || [],
    shippingAddress: r.shipping_address || {},
    paymentMethod: r.payment_method,
    paymentStatus: r.payment_status,
    orderStatus: r.order_status,
    statusHistory: r.status_history || [],
    itemsPrice: Number(r.items_price),
    tax: Number(r.tax),
    shipping: Number(r.shipping),
    discount: Number(r.discount),
    total: Number(r.total),
    coupon: r.coupon || null,
    razorpayOrderId: r.razorpay_order_id || undefined,
    razorpayPaymentId: r.razorpay_payment_id || undefined,
    deliveredAt: r.delivered_at || undefined,
    cancelledAt: r.cancelled_at || undefined,
    cancelReason: r.cancel_reason || undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
};

export const mapCoupon = (r) =>
  r && {
    _id: r.id,
    code: r.code,
    discountType: r.discount_type,
    discountValue: Number(r.discount_value),
    minOrder: Number(r.min_order),
    maxDiscount: Number(r.max_discount),
    expiryDate: r.expiry_date,
    usageLimit: r.usage_limit,
    usedCount: r.used_count,
    isActive: r.is_active,
    description: r.description || '',
    createdAt: r.created_at,
  };

export const mapAddress = (r) =>
  r && {
    _id: r.id,
    fullName: r.full_name,
    mobile: r.mobile,
    line1: r.line1,
    line2: r.line2 || '',
    city: r.city,
    state: r.state,
    country: r.country || 'India',
    postalCode: r.postal_code,
    isDefault: r.is_default,
    label: r.label || 'Home',
    createdAt: r.created_at,
  };

export const mapReview = (r, userRow = null, productRow = null) => {
  if (!r) return null;
  return {
    _id: r.id,
    user: userRow ? { _id: userRow.id, name: userRow.name, avatar: userRow.avatar || '' } : r.user_id,
    product: productRow ? { _id: productRow.id, name: productRow.name } : r.product_id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    isApproved: r.is_approved,
    isEdited: r.is_edited,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
};

export const mapNotification = (r) =>
  r && {
    _id: r.id,
    title: r.title,
    message: r.message,
    type: r.type,
    isRead: r.is_read,
    link: r.link || '',
    createdAt: r.created_at,
  };
