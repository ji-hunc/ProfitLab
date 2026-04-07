-- 1) SKU 카테고리 enum + 컬럼
do $$ begin
  create type sku_category as enum ('regular', 'deluxe_sample', 'sachet_sample', 'tester', 'posm');
exception when duplicate_object then null; end $$;

alter table public.skus
  add column if not exists category sku_category not null default 'regular';

-- 2) 세트 임시저장
alter table public.sets
  add column if not exists is_draft boolean not null default false;

create index if not exists sets_is_draft_idx on public.sets(user_id, is_draft);
