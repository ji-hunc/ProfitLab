import { createClient } from "@/lib/supabase/server";
import type { Sku, Platform } from "@/lib/types";
import { SetSimulator, type DraftSet } from "@/components/set/SetSimulator";

export default async function SimulatorPage() {
  const supabase = await createClient();
  const [{ data: skus }, { data: platforms }, { data: drafts }] = await Promise.all([
    supabase.from("skus").select("*").order("created_at", { ascending: false }),
    supabase.from("platforms").select("*").order("name"),
    supabase
      .from("sets")
      .select("id, name, sale_price, set_items(quantity, sku:skus(id, name, image_url, cost_usd))")
      .eq("is_draft", true)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">세트 시뮬레이터</h1>
        <p className="text-base text-neutral-500">SKU를 조합하면서 실시간 프로핏을 확인하세요</p>
      </header>
      <SetSimulator
        skus={(skus ?? []) as Sku[]}
        platforms={(platforms ?? []) as Platform[]}
        drafts={(drafts ?? []) as unknown as DraftSet[]}
      />
    </div>
  );
}
