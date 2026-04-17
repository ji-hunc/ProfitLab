"use client";

import { calcProfitTiers } from "@/lib/profit";
import { formatKRW, formatPct } from "@/lib/utils";

interface Props {
  salePrice: number;
  costPrice: number;
  feeRate: number;
}

export function DiscountSimulator({ salePrice, costPrice, feeRate }: Props) {
  const tiers = calcProfitTiers({ salePrice, costPrice, feeRate });

  return (
    <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
      <h3 className="text-base font-semibold">할인별 프로핏</h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => {
          const positive = t.net >= 0;
          return (
            <div
              key={t.discount}
              className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5"
            >
              <div className="text-sm font-medium text-neutral-500">{formatPct(t.discount)} 할인</div>
              <div className="mt-1 space-y-0.5 text-sm text-neutral-500">
                <div>판매가 {formatKRW(t.gross)}</div>
                <div>부가세 제외 {formatKRW(t.vatExcluded)}</div>
                {t.fee > 0 && <div>수수료 -{formatKRW(t.fee)}</div>}
              </div>
              <div
                className={`mt-3 text-3xl font-bold tracking-tight ${
                  positive ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {formatKRW(t.net)}
              </div>
              <div className={`mt-1 text-sm font-medium ${positive ? "text-emerald-600/80" : "text-red-600/80"}`}>
                마진율 {formatPct(t.marginRate)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
