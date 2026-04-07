import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SetTable, type SetWithItems } from "@/components/set/SetTable";
import { Plus } from "lucide-react";

export default async function SetsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sets")
    .select("*, set_items(quantity, sku:skus(id, name, image_url, cost_usd))")
    .order("created_at", { ascending: false });
  const sets = (data ?? []) as unknown as SetWithItems[];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">세트</h1>
          <p className="text-base text-neutral-500">{sets.length}개 등록됨</p>
        </div>
        <Link
          href="/sets/new"
          className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-base font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          <Plus className="h-4 w-4" /> 새 세트
        </Link>
      </header>

      <SetTable sets={sets} />
    </div>
  );
}
