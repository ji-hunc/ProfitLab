import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SetRow, Platform } from "@/lib/types";
import { SetDetailClient, type SetDetailItem } from "@/components/set/SetDetailClient";

export default async function SetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: set }, { data: items }, { data: platforms }] = await Promise.all([
    supabase.from("sets").select("*").eq("id", id).single(),
    supabase
      .from("set_items")
      .select("quantity, sku:skus(id, name, image_url, cost_usd)")
      .eq("set_id", id),
    supabase.from("platforms").select("*").order("name"),
  ]);
  if (!set) notFound();

  return (
    <SetDetailClient
      set={set as SetRow}
      items={(items ?? []) as unknown as SetDetailItem[]}
      platforms={(platforms ?? []) as Platform[]}
    />
  );
}
