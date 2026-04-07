-- ProfitLab initial schema
-- Money is stored as integer KRW. Percentages as numeric(5,4) in [0,1].

create extension if not exists "pgcrypto";

-- platforms
create table public.platforms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  fee_rate numeric(5,4) not null default 0 check (fee_rate >= 0 and fee_rate <= 1),
  created_at timestamptz not null default now()
);
create index on public.platforms(user_id);

-- skus
create table public.skus (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sku_code text,
  image_url text,
  cost_price integer not null default 0 check (cost_price >= 0),
  sale_price integer not null default 0 check (sale_price >= 0),
  stock integer not null default 0,
  memo text,
  default_platform_id uuid references public.platforms(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.skus(user_id);

-- sales (per-day sales records)
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  sku_id uuid not null references public.skus(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sold_at date not null,
  quantity integer not null check (quantity >= 0),
  unit_price integer not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);
create index on public.sales(sku_id, sold_at);
create index on public.sales(user_id);

-- sets
create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sale_price integer not null default 0 check (sale_price >= 0),
  memo text,
  created_at timestamptz not null default now()
);
create index on public.sets(user_id);

create table public.set_items (
  set_id uuid not null references public.sets(id) on delete cascade,
  sku_id uuid not null references public.skus(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  primary key (set_id, sku_id)
);

-- RLS
alter table public.platforms enable row level security;
alter table public.skus      enable row level security;
alter table public.sales     enable row level security;
alter table public.sets      enable row level security;
alter table public.set_items enable row level security;

create policy "own platforms" on public.platforms for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own skus" on public.skus for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own sales" on public.sales for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own sets" on public.sets for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own set_items" on public.set_items for all
  using (exists (select 1 from public.sets s where s.id = set_id and s.user_id = auth.uid()))
  with check (exists (select 1 from public.sets s where s.id = set_id and s.user_id = auth.uid()));

-- Storage bucket for SKU images
insert into storage.buckets (id, name, public) values ('sku-images', 'sku-images', true)
on conflict (id) do nothing;

create policy "public read sku-images" on storage.objects for select
  using (bucket_id = 'sku-images');
create policy "authed write sku-images" on storage.objects for insert
  with check (bucket_id = 'sku-images' and auth.role() = 'authenticated');
create policy "authed update own sku-images" on storage.objects for update
  using (bucket_id = 'sku-images' and owner = auth.uid());
create policy "authed delete own sku-images" on storage.objects for delete
  using (bucket_id = 'sku-images' and owner = auth.uid());
