/**
 * Manual DB types — replace with `supabase gen types typescript --project-id <id> > lib/types.ts`
 * once the Supabase project is created.
 */

export interface Platform {
  id: string;
  user_id: string;
  name: string;
  fee_rate: number; // 0..1
  created_at: string;
}

export type SkuCategory = "regular" | "deluxe_sample" | "sachet_sample" | "tester" | "posm";

export interface Sku {
  id: string;
  user_id: string;
  name: string;
  sku_code: string | null;
  image_url: string | null;
  cost_usd: number;
  sale_price: number;
  stock: number;
  memo: string | null;
  default_platform_id: string | null;
  category: SkuCategory;
  created_at: string;
}

export interface Sale {
  id: string;
  sku_id: string;
  user_id: string;
  sold_at: string; // YYYY-MM-DD
  quantity: number;
  unit_price: number;
  created_at: string;
}

export interface SetRow {
  id: string;
  user_id: string;
  name: string;
  sale_price: number;
  memo: string | null;
  is_draft: boolean;
  created_at: string;
}

export interface SetItem {
  set_id: string;
  sku_id: string;
  quantity: number;
}
