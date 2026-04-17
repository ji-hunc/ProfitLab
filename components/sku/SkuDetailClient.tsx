"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Sku, Sale, Platform } from "@/lib/types";
import { useFxStore } from "@/stores/useFxStore";
import { useSimulatorStore } from "@/stores/useSimulatorStore";
import { SkuImageEditor } from "./SkuImageEditor";
import { DiscountSimulator } from "@/components/profit/DiscountSimulator";
import { PlatformPicker } from "@/components/profit/PlatformPicker";
import { SalesChart, type SalesPoint } from "@/components/charts/SalesChart";
import { CsvImport } from "./CsvImport";
import { CATEGORY_LABELS, CATEGORY_BADGE } from "@/lib/categories";
import { excludeVat } from "@/lib/profit";
import { formatKRW } from "@/lib/utils";
import { Wand2 } from "lucide-react";

export function SkuDetailClient({
  sku,
  sales,
  platforms,
}: {
  sku: Sku;
  sales: Sale[];
  platforms: Platform[];
}) {
  const router = useRouter();
  const usdKrw = useFxStore((s) => s.usdKrw);
  const costKrw = Math.round(sku.cost_usd * usdKrw);
  const defaultPlatform = platforms.find((p) => p.id === sku.default_platform_id) ?? null;
  const [feeRate, setFeeRate] = useState(defaultPlatform?.fee_rate ?? 0);

  const { reset, add } = useSimulatorStore();

  function startSimulation() {
    reset();
    add({
      skuId: sku.id,
      name: sku.name,
      imageUrl: sku.image_url,
      costUsd: sku.cost_usd,
      quantity: 1,
    });
    router.push("/sets/simulator");
  }

  const grouped = new Map<string, SalesPoint>();
  for (const row of sales) {
    const cur = grouped.get(row.sold_at) ?? { date: row.sold_at, quantity: 0, revenue: 0 };
    cur.quantity += row.quantity;
    cur.revenue += row.quantity * row.unit_price;
    grouped.set(row.sold_at, cur);
  }
  const chartData = Array.from(grouped.values());

  return (
    <div className="space-y-6">
      {/* Hero card: image + title + simulate button + key stats */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-start gap-6">
          <SkuImageEditor skuId={sku.id} initialUrl={sku.image_url} alt={sku.name} />
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium ${CATEGORY_BADGE[sku.category]}`}
                  >
                    {CATEGORY_LABELS[sku.category]}
                  </span>
                  {sku.sku_code && (
                    <span className="text-sm text-neutral-500">{sku.sku_code}</span>
                  )}
                </div>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">{sku.name}</h1>
              </div>
              <button
                onClick={startSimulation}
                className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-base font-semibold text-white hover:bg-neutral-700"
              >
                <Wand2 className="h-4 w-4" /> 이 상품으로 시뮬레이션
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="원가">
                <div className="text-2xl font-bold tracking-tight">${sku.cost_usd.toFixed(2)}</div>
                <div className="text-sm text-neutral-500">{formatKRW(costKrw)}</div>
              </Stat>
              <Stat label="판매가 (VAT 포함)">
                <div className="text-2xl font-bold tracking-tight">{formatKRW(sku.sale_price)}</div>
              </Stat>
              <Stat label="부가세 제외">
                <div className="text-2xl font-bold tracking-tight">{formatKRW(excludeVat(sku.sale_price))}</div>
                <div className="text-sm text-neutral-500">프로핏 계산 기준</div>
              </Stat>
              <Stat label="재고">
                <div className="text-2xl font-bold tracking-tight">{sku.stock.toLocaleString()}</div>
                <div className="text-sm text-neutral-500">개</div>
              </Stat>
            </div>
          </div>
        </div>
      </section>

      <PlatformPicker
        platforms={platforms}
        salePrice={sku.sale_price}
        costPrice={costKrw}
        feeRate={feeRate}
        onFeeRate={setFeeRate}
      />

      <DiscountSimulator
        salePrice={sku.sale_price}
        costPrice={costKrw}
        feeRate={feeRate}
      />

      <section className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-base font-semibold">판매량</h2>
        <SalesChart data={chartData} />
        <CsvImport skuId={sku.id} />
      </section>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
      <div className="text-sm font-medium text-neutral-500">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
