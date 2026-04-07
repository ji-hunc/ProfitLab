"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { createClient } from "@/lib/supabase/client";
import { Upload } from "lucide-react";

interface Row {
  sold_at: string;
  quantity: string;
  unit_price: string;
}

export function CsvImport({ skuId }: { skuId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleFile(file: File) {
    setBusy(true);
    setMsg(null);
    Papa.parse<Row>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (result) => {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) throw new Error("로그인이 필요합니다");
          const rows = result.data
            .filter((r) => r.sold_at && r.quantity && r.unit_price)
            .map((r) => ({
              sku_id: skuId,
              user_id: user.id,
              sold_at: r.sold_at,
              quantity: parseInt(r.quantity, 10),
              unit_price: parseInt(r.unit_price, 10),
            }));
          if (rows.length === 0) throw new Error("유효한 행이 없습니다");
          const { error } = await supabase.from("sales").insert(rows);
          if (error) throw error;
          setMsg(`${rows.length}건 임포트 완료`);
          router.refresh();
        } catch (e) {
          setMsg(e instanceof Error ? e.message : "오류");
        } finally {
          setBusy(false);
        }
      },
    });
  }

  return (
    <div className="rounded-2xl border border-dashed border-neutral-300 p-4 text-sm dark:border-neutral-700">
      <label className="flex cursor-pointer items-center gap-2 text-neutral-600 dark:text-neutral-400">
        <Upload className="h-4 w-4" />
        <span>CSV 임포트 (열: sold_at, quantity, unit_price)</span>
        <input
          type="file"
          accept=".csv"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </label>
      {msg && <p className="mt-2 text-xs text-neutral-500">{msg}</p>}
    </div>
  );
}
