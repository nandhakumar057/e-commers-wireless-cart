-- ============================================================
-- ShopSphere → Supabase (PostgreSQL) schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query),
-- or with a Postgres client. Then: npm run seed
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Enums ----------
do $$ begin create type user_role as enum ('customer','admin'); exception when duplicate_object then null; end $$;
do $$ begin create type order_status as enum ('pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled'); exception when duplicate_object then null; end $$;
do $$ begin create type payment_status as enum ('pending','paid','failed','refunded'); exception when duplicate_object then null; end $$;
do $$ begin create type payment_method as enum ('razorpay','mock'); exception when duplicate_object then null; end $$;
do $$ begin create type discount_type as enum ('percent','fixed'); exception when duplicate_object then null; end $$;
do $$ begin create type notification_type as enum ('order','payment','shipping','promo','system'); exception when duplicate_object then null; end $$;

-- ---------- Users (profiles; id links to Supabase Auth users) ----------
create table if not exists users (
  id uuid primary key,
  email text unique not null,
  name text not null,
  mobile text not null,
  avatar text not null default '',
  role user_role not null default 'customer',
  is_active boolean not null default true,
  default_address_id uuid,
  password_changed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  full_name text not null,
  mobile text not null,
  line1 text not null,
  line2 text not null default '',
  city text not null,
  state text not null,
  country text not null default 'India',
  postal_code text not null,
  is_default boolean not null default false,
  label text not null default 'Home',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text not null default '',
  image text not null default '',
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null,
  category_id uuid references categories(id) on delete restrict,
  brand text not null default 'Generic',
  price numeric(12,2) not null check (price >= 0),
  discount_price numeric(12,2) check (discount_price is null or discount_price >= 0),
  stock int not null default 0 check (stock >= 0),
  sku text,
  images jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '{}'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  rating numeric(2,1) not null default 0,
  num_reviews int not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  tags jsonb not null default '[]'::jsonb,
  sold_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  is_approved boolean not null default true,
  is_edited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references carts(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity int not null default 1 check (quantity >= 1),
  saved_for_later boolean not null default false,
  variant jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id, saved_for_later)
);

create table if not exists wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references wishlists(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (wishlist_id, product_id)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid not null references users(id) on delete cascade,
  items jsonb not null,
  shipping_address jsonb not null,
  payment_method text not null default 'razorpay',
  payment_status text not null default 'pending',
  order_status text not null default 'pending',
  status_history jsonb not null default '[]'::jsonb,
  items_price numeric(12,2) not null,
  tax numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null,
  coupon text,
  razorpay_order_id text,
  razorpay_payment_id text,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  method text not null default 'razorpay',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  status text not null default 'pending',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null default 'percent',
  discount_value numeric(12,2) not null,
  min_order numeric(12,2) not null default 0,
  max_discount numeric(12,2) not null default 0,
  expiry_date timestamptz not null,
  usage_limit int not null default 0,
  used_count int not null default 0,
  is_active boolean not null default true,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system',
  is_read boolean not null default false,
  link text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index if not exists idx_addresses_user on addresses(user_id);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_active on products(is_active);
create index if not exists idx_products_featured on products(is_featured) where is_featured;
create index if not exists idx_reviews_product on reviews(product_id);
create index if not exists idx_cart_items_cart on cart_items(cart_id);
create index if not exists idx_wishlist_items_wishlist on wishlist_items(wishlist_id);
create index if not exists idx_orders_user on orders(user_id);
create index if not exists idx_orders_status on orders(order_status);
create index if not exists idx_orders_created on orders(created_at);
create index if not exists idx_orders_paid on orders(payment_status) where payment_status = 'paid';
create index if not exists idx_payments_order on payments(order_id);
create index if not exists idx_notifications_user on notifications(user_id);
create index if not exists idx_notifications_unread on notifications(user_id, is_read) where not is_read;

-- ---------- updated_at trigger ----------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare t text;
begin
  foreach t in array array['users','addresses','categories','products','reviews','carts','cart_items','wishlists','orders','payments','coupons','notifications'] loop
    execute format('drop trigger if exists trg_%s_updated on %I', t, t);
    execute format('create trigger trg_%s_updated before update on %I for each row execute function set_updated_at()', t, t);
  end loop;
end $$;
