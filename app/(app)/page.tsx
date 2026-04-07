import { createClient } from "@/lib/supabase/server";
import type { Sku } from "@/lib/types";
import { FxRateInput } from "@/components/profit/FxRateInput";
import { DashboardStats } from "@/components/DashboardStats";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: skus } = await supabase.from("skus").select("*").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">대시보드</h1>
        <p className="text-base text-neutral-500">SKU 프로핏 한눈에 보기</p>
      </header>

      <FxRateInput />
      <DashboardStats skus={(skus ?? []) as Sku[]} />
    </div>
  );
}
