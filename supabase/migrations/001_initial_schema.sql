-- ─── JAAYMA — Schéma initial ─────────────────────────────────────────────────
create extension if not exists pgcrypto;

-- Users applicatifs (un seul vrai user Supabase = super admin)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique not null,
  phone text,
  password_hash text not null,
  role text not null check (role in ('super_admin','manager','seller','buyer','deliverer','influencer')),
  avatar_url text,
  is_active boolean default true,
  balance numeric default 0,
  created_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name_fr text not null,
  name_en text not null,
  icon text,
  parent_id uuid references categories(id)
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references users(id),
  title text not null,
  description text,
  price numeric not null,
  stock integer default 0,
  category_id uuid references categories(id),
  images text[],
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  influencer_id uuid references users(id),
  usage_count integer default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references users(id),
  seller_id uuid references users(id),
  product_id uuid references products(id),
  quantity integer not null,
  unit_price numeric not null,
  total_price numeric not null,
  platform_fee numeric,
  influencer_id uuid references users(id),
  influencer_fee numeric,
  promo_code text,
  status text default 'pending' check (status in ('pending','confirmed','delivering','delivered','cancelled','disputed')),
  delivery_code text unique,
  payment_method text check (payment_method in ('wave','orange_money','cash')),
  payment_status text default 'pending',
  created_at timestamptz default now()
);

create table if not exists deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id),
  deliverer_id uuid references users(id),
  address_pickup text,
  address_dropoff text,
  scheduled_at timestamptz,
  status text default 'assigned' check (status in ('assigned','in_progress','delivered','failed')),
  delivery_code text,
  notes text,
  created_at timestamptz default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  order_id uuid references orders(id),
  type text check (type in ('sale_credit','commission','withdrawal','refund')),
  amount numeric not null,
  balance_before numeric,
  balance_after numeric,
  description text,
  created_at timestamptz default now()
);

create table if not exists platform_config (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value text not null,
  updated_by uuid references users(id),
  updated_at timestamptz default now()
);

-- Index
create index if not exists idx_products_seller on products(seller_id);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_orders_buyer on orders(buyer_id);
create index if not exists idx_orders_seller on orders(seller_id);
create index if not exists idx_deliveries_deliverer on deliveries(deliverer_id);
create index if not exists idx_transactions_user on transactions(user_id);

-- Config par défaut
insert into platform_config (key, value) values
  ('platform_fee_percent', '10'),
  ('influencer_default_percent', '5')
on conflict (key) do nothing;

-- Catégories de départ
insert into categories (name_fr, name_en, icon) values
  ('Mode & Vêtements', 'Fashion & Clothing', 'shirt-outline'),
  ('Électronique', 'Electronics', 'phone-portrait-outline'),
  ('Maison & Déco', 'Home & Decor', 'home-outline'),
  ('Beauté & Santé', 'Beauty & Health', 'sparkles-outline'),
  ('Alimentation', 'Food', 'restaurant-outline'),
  ('Autres', 'Others', 'grid-outline')
on conflict do nothing;

-- Storage bucket produits (à créer aussi via dashboard si besoin)
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;
