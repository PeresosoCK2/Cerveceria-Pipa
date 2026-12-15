-- PIPA BAR (Rojas, Buenos Aires) - Supabase / PostgreSQL Schema
-- Compatible con Supabase + Edge Function sync-fudo

create table if not exists public.products (
  id bigserial primary key,
  external_id text unique,
  name text not null,
  category text not null,
  description text not null default '',
  price integer not null default 0,
  image_url text not null default '',
  is_customer_visible boolean not null default true,
  is_available boolean not null default true,
  fudo_synced boolean not null default false,
  manual_price_override boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.sales (
  id bigserial primary key,
  external_sale_id text not null unique,
  product_external_id text,
  product_name text not null,
  quantity integer not null default 1,
  total_amount integer not null default 0,
  sold_at timestamptz not null default now()
);

create table if not exists public.events_stats (
  id bigserial primary key,
  stat_date date not null unique,
  top_product_name text not null,
  top_product_qty integer not null default 0,
  total_sales_today integer not null default 0,
  orders_count_today integer not null default 0,
  source text not null default 'fudo',
  updated_at timestamptz not null default now()
);

create table if not exists public.promos_events (
  id bigserial primary key,
  title text not null,
  kind text not null default 'promo',
  schedule text not null,
  event_date text not null default '',
  description text not null default '',
  badge_text text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id bigserial primary key,
  customer_name text not null,
  customer_phone text not null,
  order_type text not null default 'takeaway',
  table_or_address text not null default '',
  notes text not null default '',
  items_json text not null,
  total_amount integer not null default 0,
  fudo_order_id text not null default '',
  fudo_sync_status text not null default 'pending_fudo',
  fudo_error text not null default '',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.promos_events enable row level security;
alter table public.events_stats enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;

create policy "Public read visible products"
  on public.products for select
  using (is_customer_visible = true);

create policy "Public read active promos"
  on public.promos_events for select
  using (is_active = true);

create policy "Public read site settings"
  on public.site_settings for select
  using (true);
