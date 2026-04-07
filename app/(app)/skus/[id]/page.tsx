import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Sku, Sale, Platform } from "@/lib/types";
import { SkuDetailClient } from "@/components/sku/SkuDetailClient";

export default async function SkuDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: sku }, { data: sales }, { data: platforms }] = await Promise.all([
    supabase.from("skus").select("*").eq("id", id).single(),
    supabase.from("sales").select("*").eq("sku_id", id).order("sold_at"),
    supabase.from("platforms").select("*").order("name"),
  ]);
  if (!sku) notFound();

  return (
    <SkuDetailClient
      sku={sku as Sku}
      sales={(sales ?? []) as Sale[]}
      platforms={(platforms ?? []) as Platform[]}
    />
  );
}
