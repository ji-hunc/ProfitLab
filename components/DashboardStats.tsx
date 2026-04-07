"use client";

import { useMemo } from "react";
import type { Sku } from "@/lib/types";
import { calcProfit } from "@/lib/profit";
import { useFxStore } from "@/stores/useFxStore";
import { formatKRW, formatPct } from "@/lib/utils";

export function DashboardStats({ skus }: { skus: Sku[] }) {
  const usdKrw = useFxStore((s) => s.usdKrw);
  const { totalSkus, avgMargin, totalProfit, top } = useMemo(() => {
    const computed = skus.map((s) => ({
      sku: s,
      ...calcProfit({ salePrice: s.sale_price, costPrice: s.cost_usd * usdKrw }),
    }));
    return {
      totalSkus: skus.length,
      avgMargin: computed.length === 0 ? 0 : computed.reduce((a, c) => a + c.marginRate, 0) / computed.length,
      totalProfit: computed.reduce((a, c) => a + c.net, 0),
      top: [...computed].sort((a, b) => b.net - a.net).slice(0, 5),
    };
  }, [skus, usdKrw]);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card label="등록된 SKU" value={`${totalSkus}개`} />
        <Card label="평균 마진율" value={formatPct(avgMargin)} />
        <Card label="총 잠재 프로핏" value={formatKRW(totalProfit)} />
      </div>

      <section className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="mb-4 text-base font-semibold">Top 5 프로핏</h2>
        {top.length === 0 ? (
          <p className="text-base text-neutral-500">아직 등록된 SKU가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {top.map((c) => (
              <li key={c.sku.id} className="flex items-center justify-between py-3 text-base">
                <span>{c.sku.name}</span>
                <span className="font-semibold text-emerald-600">{formatKRW(c.net)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="text-sm text-neutral-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}
