import { createClient } from "@/lib/supabase/server";
import type { Platform } from "@/lib/types";
import { PlatformManager } from "@/components/profit/PlatformManager";

export default async function PlatformsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("platforms").select("*").order("name");
  const platforms = (data ?? []) as Platform[];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">플랫폼</h1>
        <p className="text-base text-neutral-500">판매 플랫폼과 수수료율을 관리하세요</p>
      </header>
      <PlatformManager initial={platforms} />
    </div>
  );
}
