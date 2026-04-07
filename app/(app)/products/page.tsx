import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Sku } from "@/lib/types";
import { ProductTable, type SetWithItems } from "@/components/product/ProductTable";
import { Plus, FileSpreadsheet, Boxes } from "lucide-react";

export default async function ProductsPage() {
  const supabase = await createClient();
  const [{ data: skus }, { data: sets }] = await Promise.all([
    supabase.from("skus").select("*").order("created_at", { ascending: false }),
    supabase
      .from("sets")
      .select("*, set_items(quantity, sku:skus(id, name, image_url, cost_usd))")
      .eq("is_draft", false)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">상품</h1>
          <p className="text-base text-neutral-500">SKU와 세트를 한곳에서 관리하세요</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/skus/import"
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-3 text-base font-medium hover:bg-neutral-100"
          >
            <FileSpreadsheet className="h-4 w-4" /> 엑셀 임포트
          </Link>
          <Link
            href="/sets/simulator"
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-3 text-base font-medium hover:bg-neutral-100"
          >
            <Boxes className="h-4 w-4" /> 세트 시뮬레이터
          </Link>
          <Link
            href="/skus/new"
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-base font-medium text-white hover:bg-neutral-700"
          >
            <Plus className="h-4 w-4" /> 새 SKU
          </Link>
        </div>
      </header>

      <ProductTable skus={(skus ?? []) as Sku[]} sets={(sets ?? []) as unknown as SetWithItems[]} />
    </div>
  );
}
