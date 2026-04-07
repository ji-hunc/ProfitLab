"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import type { Sku } from "@/lib/types";
import { calcProfit } from "@/lib/profit";
import { useFilterStore, type SortKey } from "@/stores/useFilterStore";
import { useFxStore } from "@/stores/useFxStore";
import { ProfitBadge } from "@/components/profit/ProfitBadge";
import { formatKRW } from "@/lib/utils";
import { ArrowUpDown, Search } from "lucide-react";

export function SkuTable({ skus }: { skus: Sku[] }) {
  const { search, sortKey, sortDesc, setSearch, setSort } = useFilterStore();
  const usdKrw = useFxStore((s) => s.usdKrw);

  const rows = useMemo(() => {
    const enriched = skus
      .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
      .map((s) => {
        const costKrw = Math.round(s.cost_usd * usdKrw);
        return {
          sku: s,
          costKrw,
          profit: calcProfit({ salePrice: s.sale_price, costPrice: costKrw }),
        };
      });
    enriched.sort((a, b) => {
      const dir = sortDesc ? -1 : 1;
      switch (sortKey) {
        case "profit":
          return (a.profit.net - b.profit.net) * dir;
        case "margin":
          return (a.profit.marginRate - b.profit.marginRate) * dir;
        case "name":
          return a.sku.name.localeCompare(b.sku.name) * dir;
        case "created":
          return a.sku.created_at.localeCompare(b.sku.created_at) * dir;
        case "cost":
          return (a.sku.cost_usd - b.sku.cost_usd) * dir;
        case "sale":
          return (a.sku.sale_price - b.sku.sale_price) * dir;
      }
    });
    return enriched;
  }, [skus, search, sortKey, sortDesc, usdKrw]);

  if (skus.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-base text-neutral-500 dark:border-neutral-700">
        아직 등록된 SKU가 없습니다. 상단의 &quot;새 SKU&quot; 또는 &quot;엑셀 임포트&quot;로 추가하세요.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
        <Search className="h-5 w-5 text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="이름 검색…"
          className="w-full bg-transparent text-base outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <table className="w-full text-base">
          <thead className="bg-neutral-50 text-sm uppercase text-neutral-500 dark:bg-neutral-950">
            <tr>
              <th className="px-6 py-4 text-left">이미지</th>
              <ThSort label="이름" k="name" sortKey={sortKey} sortDesc={sortDesc} onClick={setSort} />
              <ThSort label="원가" k="cost" sortKey={sortKey} sortDesc={sortDesc} onClick={setSort} align="right" />
              <ThSort label="판매가" k="sale" sortKey={sortKey} sortDesc={sortDesc} onClick={setSort} align="right" />
              <ThSort label="마진율" k="margin" sortKey={sortKey} sortDesc={sortDesc} onClick={setSort} align="right" />
              <ThSort label="프로핏" k="profit" sortKey={sortKey} sortDesc={sortDesc} onClick={setSort} align="right" />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ sku, costKrw, profit }) => (
              <tr
                key={sku.id}
                className="border-t border-neutral-100 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-950"
              >
                <td className="px-6 py-5">
                  {sku.image_url ? (
                    <Image
                      src={sku.image_url}
                      alt={sku.name}
                      width={72}
                      height={72}
                      className="h-18 w-18 rounded-lg object-cover"
                      style={{ height: 72, width: 72 }}
                      unoptimized
                    />
                  ) : (
                    <div className="h-[72px] w-[72px] rounded-lg bg-neutral-100 dark:bg-neutral-800" />
                  )}
                </td>
                <td className="px-6 py-5">
                  <Link href={`/skus/${sku.id}`} className="text-lg font-semibold hover:underline">
                    {sku.name}
                  </Link>
                  {sku.sku_code && <div className="text-sm text-neutral-400">{sku.sku_code}</div>}
                </td>
                <td className="px-6 py-5 text-right text-neutral-500">
                  <div className="text-base">${sku.cost_usd.toFixed(2)}</div>
                  <div className="text-sm text-neutral-400">{formatKRW(costKrw)}</div>
                </td>
                <td className="px-6 py-5 text-right">{formatKRW(sku.sale_price)}</td>
                <td className="px-6 py-5 text-right text-neutral-500">{(profit.marginRate * 100).toFixed(1)}%</td>
                <td className="px-6 py-5 text-right">
                  <ProfitBadge net={profit.net} marginRate={profit.marginRate} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ThSort({
  label,
  k,
  sortKey,
  sortDesc,
  onClick,
  align = "left",
}: {
  label: string;
  k: SortKey;
  sortKey: SortKey;
  sortDesc: boolean;
  onClick: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = sortKey === k;
  return (
    <th className={`px-6 py-4 ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        onClick={() => onClick(k)}
        className={`inline-flex items-center gap-1 ${active ? "text-neutral-900 dark:text-white" : ""}`}
      >
        {label} <ArrowUpDown className="h-3 w-3" />
        {active && <span className="text-xs">{sortDesc ? "↓" : "↑"}</span>}
      </button>
    </th>
  );
}
