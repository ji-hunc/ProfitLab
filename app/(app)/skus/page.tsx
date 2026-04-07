import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Sku } from "@/lib/types";
import { SkuTable } from "@/components/sku/SkuTable";
import { Plus, FileSpreadsheet } from "lucide-react";

export default async function SkusPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("skus").select("*").order("created_at", { ascending: false });
  const skus = (data ?? []) as Sku[];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">SKU</h1>
          <p className="text-base text-neutral-500">{skus.length}개 등록됨</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/skus/import"
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-3 text-base font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
          >
            <FileSpreadsheet className="h-4 w-4" /> 엑셀 임포트
          </Link>
          <Link
            href="/skus/new"
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-base font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <Plus className="h-4 w-4" /> 새 SKU
          </Link>
        </div>
      </header>

      <SkuTable skus={skus} />
    </div>
  );
}
