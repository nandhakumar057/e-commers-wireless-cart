import { supabaseAdminConfigured } from '../config/index.js';
import { supabase } from '../config/supabase.js';
import { slugify } from '../utils/transformers.js';

const img = (seed, w = 900, h = 900) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const categories = [
  { name: 'Electronics', description: 'Gadgets, audio, wearables and more', image: img('electronics') },
  { name: 'Mobiles', description: 'Smartphones and accessories', image: img('mobiles') },
  { name: 'Laptops', description: 'Laptops and computing devices', image: img('laptops') },
  { name: 'Fashion', description: 'Trendy clothing and accessories', image: img('fashion') },
  { name: 'Home Appliances', description: 'Make your home smarter', image: img('homeappliances') },
  { name: 'Books', description: 'Bestsellers and timeless classics', image: img('books') },
  { name: 'Sports', description: 'Gear for every athlete', image: img('sports') },
  { name: 'Beauty', description: 'Premium personal care', image: img('beauty') },
];

// [name, category, brand, price, discountPrice, stock, seeds, description, tags]
const products = [
  ['Aurora Wireless Earbuds', 'Electronics', 'SoundWave', 2999, 1999, 150, ['aurora-buds'], 'Immersive sound with ANC, 30h battery life and low-latency gaming mode.', ['wireless', 'audio', 'anc']],
  ['Nova Smart Watch', 'Electronics', 'PulseTech', 5499, 4299, 120, ['nova-watch'], 'AMOLED display, heart-rate & SpO2 monitoring, 10-day battery.', ['wearable', 'fitness']],
  ['Volt 20W Fast Charger', 'Electronics', 'Zap', 999, 649, 300, ['volt-charger'], 'GaN fast charger compatible with phones, tablets and laptops.', ['charger', 'accessory']],
  ['Echo Soundbar 2.1', 'Electronics', 'SoundWave', 12999, 9999, 60, ['echo-soundbar'], '2.1 channel soundbar with wireless subwoofer and Dolby Audio.', ['audio', 'home-theater']],
  ['Pixel 4K Action Camera', 'Electronics', 'TrailCam', 21999, 17999, 40, ['pixel-cam'], '4K/60fps stabilization, waterproof to 30m, touch screen.', ['camera', 'sports']],
  ['Galaxy X5 Pro', 'Mobiles', 'NovaMobile', 69999, 59999, 80, ['galaxy-x5'], '6.8" AMOLED 120Hz, 200MP camera, 5000mAh with 65W charging.', ['5g', 'flagship']],
  ['Nimbus Z8', 'Mobiles', 'CloudX', 24999, 19999, 200, ['nimbus-z8'], 'Best value 5G smartphone with 108MP camera and 6000mAh battery.', ['5g', 'budget-flagship']],
  ['Pocket Mini 4G', 'Mobiles', 'CloudX', 8999, 6999, 350, ['pocket-mini'], 'Compact 4G phone, 64GB storage, 2-day battery life.', ['budget', 'compact']],
  ['Aero Gaming Phone', 'Mobiles', 'NovaMobile', 54999, 49999, 50, ['aero-gaming'], 'Snapdragon flagship, 165Hz display, dual cooling fans.', ['gaming', '5g']],
  ['UltraBook Air 14', 'Laptops', 'Zenith', 84999, 72999, 45, ['ultrabook-air'], '1.2kg aluminium ultrabook, 14" 2.8K OLED, 18h battery.', ['ultrabook', 'oled']],
  ['Studio Pro 16', 'Laptops', 'Zenith', 159999, 139999, 25, ['studio-pro'], '16" mini-LED, M-class performance, ideal for creators.', ['creator', 'pro']],
  ['PowerNote 15', 'Laptops', 'SwiftTech', 45999, 38999, 90, ['powernote'], '15.6" FHD, 16GB RAM, 512GB SSD — all-rounder for work and study.', ['work', 'student']],
  ['Titan Gaming Laptop', 'Laptops', 'SwiftTech', 119999, 104999, 30, ['titan-gaming'], 'RTX graphics, 240Hz display, RGB keyboard, liquid cooling.', ['gaming', 'high-performance']],
  ['Classic Denim Jacket', 'Fashion', 'UrbanWear', 2499, 1799, 140, ['denim-jacket'], 'Timeless blue denim jacket with premium stitching.', ['denim', 'jacket']],
  ['Slim Fit Cotton Shirt', 'Fashion', 'UrbanWear', 1299, 899, 260, ['slim-shirt'], 'Breathable pure cotton shirt in multiple colors.', ['shirt', 'formal']],
  ['RunFlex Sneakers', 'Fashion', 'StrideCo', 3999, 2799, 180, ['runflex-sneakers'], 'Featherlight knit sneakers with memory-foam insole.', ['sneakers', 'running']],
  ['Aviator Sunglasses', 'Fashion', 'LuxeOptics', 1799, 1199, 210, ['aviator-sunglasses'], 'Polarized UV400 lenses with metal frame.', ['sunglasses', 'accessory']],
  ['Hooded Sweatshirt', 'Fashion', 'CozyFit', 1499, 999, 320, ['hoodie'], 'Ultra-soft fleece hoodie, unisex fit.', ['hoodie', 'casual']],
  ['Breeze Tower Fan', 'Home Appliances', 'HomeAir', 5999, 4499, 75, ['tower-fan'], 'Bladeless tower fan with remote, timer and sleep mode.', ['fan', 'cooling']],
  ['FrostGuard Fridge 300L', 'Home Appliances', 'ChillPro', 38999, 33999, 20, ['fridge'], 'Inverter 300L refrigerator, energy rating 5-star.', ['fridge', 'kitchen']],
  ['PureFlow Water Purifier', 'Home Appliances', 'AquaSafe', 12999, 10499, 55, ['purifier'], '7-stage RO+UV purification with mineral retention.', ['water', 'kitchen']],
  ['ChefPro Air Fryer', 'Home Appliances', 'KitchenIQ', 8999, 6499, 95, ['air-fryer'], '5.5L air fryer with 12 presets and digital touch panel.', ['cooking', 'kitchen']],
  ['SpinDry Washing Machine', 'Home Appliances', 'CleanWave', 27999, 23999, 35, ['washing-machine'], '8kg front-load with 16 wash programs and steam clean.', ['laundry', 'home']],
  ['The Midnight Library', 'Books', 'Penguin', 699, 449, 400, ['midnight-library'], 'A bestselling novel about the choices that define our lives.', ['fiction', 'bestseller']],
  ['Atomic Habits', 'Books', 'Random House', 799, 499, 500, ['atomic-habits'], 'Tiny changes, remarkable results — the #1 habit guide.', ['self-help', 'bestseller']],
  ['Thinking, Fast and Slow', 'Books', 'Farrar', 999, 649, 150, ['thinking-fast'], 'Nobel laureate Daniel Kahneman on how we think.', ['psychology', 'classic']],
  ['The Psychology of Money', 'Books', 'Harriman', 599, 399, 380, ['psychology-money'], 'Timeless lessons on wealth, greed and happiness.', ['finance', 'bestseller']],
  ['ProGrip Yoga Mat', 'Sports', 'FlexFit', 1499, 999, 220, ['yoga-mat'], '6mm TPE mat with alignment lines and carry strap.', ['yoga', 'fitness']],
  ['Velocity Cycling Helmet', 'Sports', 'RideSafe', 2499, 1799, 130, ['cycle-helmet'], 'Aero helmet with MIPS protection and magnetic buckle.', ['cycling', 'safety']],
  ['CourtPro Tennis Racket', 'Sports', 'AceSports', 4999, 3799, 60, ['tennis-racket'], 'Graphite frame racket, ideal for intermediate players.', ['tennis', 'racket']],
  ['Dumbbell Set 20kg', 'Sports', 'IronCore', 3999, 2999, 85, ['dumbbell-set'], 'Adjustable 20kg pair with non-slip grip and stand.', ['gym', 'strength']],
  ['Glow Serum Vitamin C', 'Beauty', 'DermaPure', 1299, 899, 280, ['vitamin-c-serum'], '20% Vitamin C serum with hyaluronic acid and E.', ['skincare', 'serum']],
  ['Hydra Night Cream', 'Beauty', 'DermaPure', 999, 699, 240, ['night-cream'], 'Overnight hydration cream with ceramides.', ['skincare', 'cream']],
  ['Satin Matte Lipstick', 'Beauty', 'VelvetRose', 699, 449, 310, ['lipstick'], 'Long-wear satin lipstick, cruelty-free.', ['makeup', 'lipstick']],
  ['Herbal Shampoo 400ml', 'Beauty', 'NaturaHerbs', 549, 349, 420, ['herbal-shampoo'], 'Sulphate-free shampoo with aloe vera and neem.', ['haircare', 'shampoo']],
];

const sample = [
  { rating: 5, title: 'Absolutely love it!', comment: 'Exceeded my expectations. Quality is top notch and delivery was fast.' },
  { rating: 4, title: 'Great value for money', comment: 'Very good product at this price point. Would recommend.' },
  { rating: 4, title: 'Solid purchase', comment: 'Works as described. Packaging was great too.' },
];

function addDays(d) {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date;
}

const coupons = [
  { code: 'WELCOME10', discountType: 'percent', discountValue: 10, minOrder: 500, maxDiscount: 500, expiryDate: addDays(30), usageLimit: 0, isActive: true, description: '10% off your first order (max ₹500)' },
  { code: 'SAVE20', discountType: 'percent', discountValue: 20, minOrder: 2000, maxDiscount: 1500, expiryDate: addDays(15), usageLimit: 100, isActive: true, description: '20% off orders above ₹2,000 (max ₹1,500)' },
  { code: 'FLAT100', discountType: 'fixed', discountValue: 100, minOrder: 999, maxDiscount: 0, expiryDate: addDays(10), usageLimit: 0, isActive: true, description: 'Flat ₹100 off on orders above ₹999' },
];

const createAuthUser = async ({ email, password, name, mobile, role }) => {
  let userId = null;
  const { data: created, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, mobile },
  });
  if (created?.user) userId = created.user.id;
  else if (/already (been )?registered/i.test(error?.message || '')) {
    const { data: listed } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const existing = listed?.users?.find((u) => u.email === email);
    if (existing) userId = existing.id;
  }
  if (!userId) throw new Error(`Could not create/lookup auth user ${email}: ${error?.message || 'unknown error'}`);

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .upsert({ id: userId, email, name, mobile, role }, { onConflict: 'id' })
    .select('*')
    .single();
  if (profileError) throw profileError;
  return profile;
};

const insertIfMissing = async (table, row, conflictKey) => {
  const { data, error } = await supabase
    .from(table)
    .upsert(row, conflictKey ? { onConflict: conflictKey } : {})
    .select('*')
    .single();
  if (error) throw error;
  return data;
};

async function seed() {
  console.log('🌱 Seeding Supabase database...\n');

  if (!supabaseAdminConfigured) {
    console.error('❌ SUPABASE_SERVICE_ROLE_KEY not set in server/.env');
    console.error('   Seeding creates auth users via the admin API, which requires the service_role key.');
    console.error('   Get it from Supabase Dashboard → Project Settings → API Keys → service_role.');
    process.exit(1);
  }

  // Wipe existing data (FK-safe order). Users are kept (Supabase Auth rows).
  const tables = [
    'notifications', 'payments', 'orders', 'cart_items', 'wishlist_items',
    'carts', 'wishlists', 'reviews', 'products', 'coupons', 'addresses',
  ];
  for (const t of tables) {
    const { error } = await supabase
      .from(t)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) console.warn(`⚠️  Could not clear "${t}": ${error.message}`);
  }

  // ----- Users (Supabase Auth) -----
  const admin = await createAuthUser({
    email: process.env.SEED_ADMIN_EMAIL || 'admin@shopsphere.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
    name: 'ShopSphere Admin',
    mobile: '+91 98765 43210',
    role: 'admin',
  });
  const demo = await createAuthUser({
    email: process.env.SEED_USER_EMAIL || 'demo@shopsphere.com',
    password: process.env.SEED_USER_PASSWORD || 'Demo@123',
    name: 'Demo Customer',
    mobile: '+91 91234 56789',
    role: 'customer',
  });

  const { data: address } = await supabase
    .from('addresses')
    .insert({
      user_id: demo.id,
      full_name: 'Demo Customer',
      mobile: '+91 91234 56789',
      line1: '42, MG Road',
      line2: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      postal_code: '560038',
      is_default: true,
      label: 'Home',
    })
    .select('*')
    .single();
  await supabase.from('users').update({ default_address_id: address.id }).eq('id', demo.id);

  for (const uid of [demo.id, admin.id]) {
    await insertIfMissing('carts', { user_id: uid }, 'user_id');
    await insertIfMissing('wishlists', { user_id: uid }, 'user_id');
  }

  // ----- Categories -----
  const catDocs = [];
  const catByName = {};
  for (const c of categories) {
    const doc = await insertIfMissing('categories', { ...c, slug: slugify(c.name) }, 'name');
    catDocs.push(doc);
    catByName[doc.name] = doc.id;
  }

  // ----- Products -----
  let featuredCount = 0;
  const productDocs = [];
  for (const [name, catName, brand, price, discountPrice, stock, seeds, description, tags] of products) {
    const { data, error } = await supabase
      .from('products')
      .insert({
        name,
        slug: slugify(name),
        category_id: catByName[catName],
        brand,
        price,
        discount_price: discountPrice,
        stock,
        images: [img(seeds[0]), img(`${seeds[0]}-2`), img(`${seeds[0]}-3`)],
        description,
        tags,
        is_featured: featuredCount < 8,
        sold_count: Math.floor(Math.random() * 400) + 20,
        specifications: {
          Brand: brand,
          Warranty: `${Math.floor(Math.random() * 2) + 1} year(s)`,
          'Country of Origin': 'India',
        },
      })
      .select('*')
      .single();
    if (error) throw error;
    featuredCount += 1;
    productDocs.push(data);
  }

  // ----- Reviews (first 10 products) -----
  for (let i = 0; i < Math.min(10, productDocs.length); i++) {
    const p = productDocs[i];
    for (const s of sample) {
      await supabase.from('reviews').insert({ user_id: demo.id, product_id: p.id, ...s });
    }
  }
  for (const p of productDocs.slice(0, 10)) {
    const { data: revs } = await supabase
      .from('reviews')
      .select('rating')
      .eq('product_id', p.id)
      .eq('is_approved', true);
    if (revs?.length) {
      const avg = revs.reduce((a, r) => a + r.rating, 0) / revs.length;
      await supabase
        .from('products')
        .update({ rating: Math.round(avg * 10) / 10, num_reviews: revs.length })
        .eq('id', p.id);
    }
  }

  // ----- Coupons -----
  await supabase.from('coupons').insert(
    coupons.map((c) => ({
      code: c.code,
      discount_type: c.discountType,
      discount_value: c.discountValue,
      min_order: c.minOrder,
      max_discount: c.maxDiscount,
      expiry_date: c.expiryDate.toISOString(),
      usage_limit: c.usageLimit,
      is_active: c.isActive,
      description: c.description,
    }))
  );

  console.log('\n✅ Seed complete!\n');
  console.log('──────────────────────────────────────────────');
  console.log('   Admin login : admin@shopsphere.com');
  console.log('   Password    : Admin@123');
  console.log('');
  console.log('   Customer    : demo@shopsphere.com');
  console.log('   Password    : Demo@123');
  console.log('──────────────────────────────────────────────');
  console.log(`   Categories : ${catDocs.length}`);
  console.log(`   Products   : ${productDocs.length}`);
  console.log(`   Coupons    : ${coupons.length}  (try WELCOME10 / SAVE20 / FLAT100)`);
  console.log('──────────────────────────────────────────────\n');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  });
