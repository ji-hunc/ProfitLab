import { SkuForm } from "@/components/sku/SkuForm";
import { createClient } from "@/lib/supabase/server";
import type { Platform } from "@/lib/types";

export default async function NewSkuPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("platforms").select("*").order("name");
  const platforms = (data ?? []) as Platform[];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">새 SKU</h1>
        <p className="text-base text-neutral-500">상품 정보를 입력하세요</p>
      </header>
      <SkuForm platforms={platforms} />
    </div>
  );
}
