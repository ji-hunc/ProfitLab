"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Platform } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { formatPct } from "@/lib/utils";

export function PlatformManager({ initial }: { initial: Platform[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [list, setList] = useState(initial);
  const [name, setName] = useState("");
  const [feePct, setFeePct] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name) return;
    setBusy(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const fee_rate = Math.max(0, Math.min(1, parseFloat(feePct) / 100 || 0));
    const { data, error } = await supabase
      .from("platforms")
      .insert({ name, fee_rate, user_id: user.id })
      .select()
      .single();
    setBusy(false);
    if (error) return;
    setList([...list, data as Platform]);
    setName("");
    setFeePct("");
    router.refresh();
  }

  async function remove(id: string) {
    await supabase.from("platforms").delete().eq("id", id);
    setList(list.filter((p) => p.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="flex gap-2 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="플랫폼 이름 (예: 쿠팡)"
          className="flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <input
          value={feePct}
          onChange={(e) => setFeePct(e.target.value)}
          placeholder="수수료 %"
          type="number"
          step="0.1"
          className="w-28 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-neutral-700"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          추가
        </button>
      </form>

      <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900">
        {list.length === 0 && (
          <li className="p-6 text-center text-sm text-neutral-500">등록된 플랫폼이 없습니다.</li>
        )}
        {list.map((p) => (
          <li key={p.id} className="flex items-center justify-between p-4">
            <div>
              <div className="text-sm font-medium">{p.name}</div>
              <div className="text-xs text-neutral-500">수수료 {formatPct(p.fee_rate)}</div>
            </div>
            <button onClick={() => remove(p.id)} className="text-neutral-400 hover:text-red-500">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
