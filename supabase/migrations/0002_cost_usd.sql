-- Convert SKU cost from KRW integer to USD numeric.
-- WARNING: existing cost values are reset to 0.

alter table public.skus rename column cost_price to cost_usd;
alter table public.skus alter column cost_usd drop default;
alter table public.skus alter column cost_usd type numeric(12,2) using 0;
alter table public.skus alter column cost_usd set default 0;
alter table public.skus alter column cost_usd set not null;
