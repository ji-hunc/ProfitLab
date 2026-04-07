"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import type { Sku, SkuCategory } from "@/lib/types";
import { calcProfit } from "@/lib/profit";
import { useFxStore } from "@/stores/useFxStore";
import { useProductFilterStore, type ProductSortKey } from "@/stores/useProductFilterStore";
import { ProfitBadge } from "@/components/profit/ProfitBadge";
import { SetThumbCollage } from "@/components/set/SetThumbCollage";
import { CATEGORY_LABELS, CATEGORY_BADGE } from "@/lib/categories";
import { formatKRW } from "@/lib/utils";
import { ArrowUpDown, Search, Package, Boxes } from "lucide-react";

export interface SetWithItems {
  id: string;
  name: string;
  sale_price: number;
  set_items: {
    quantity: number;
    sku: { id: string; name: string; image_url: string | null; cost_usd: number };
  }[];
}

type Row = {
  kind: "sku" | "set";
  id: string;
  name: string;
  href: string;
  category: SkuCategory | null;
  costUsd: number;
  costKrw: number;
  salePrice: number;
  net: number;
  marginRate: number;
  thumb: { type: "single"; url: string | null } | { type: "collage"; urls: (string | null)[] };
};

type SortKey = ProductSortKey;

export function ProductTable({ skus, sets }: { skus: Sku[]; sets: SetWithItems[] }) {
  const usdKrw = useFxStore((s) => s.usdKrw);
  const {
    showSku,
    showSet,
    search,
    sortKey,
    desc,
    setShowSku,
    setShowSet,
    setSearch,
    toggleSort,
  } = useProductFilterStore();

  const rows = useMemo(() => {
    const out: Row[] = [];
    if (showSku) {
      for (const s of skus) {
        const costKrw = Math.round(s.cost_usd * usdKrw);
        const profit = calcProfit({ salePrice: s.sale_price, costPrice: costKrw });
        out.push({
          kind: "sku",
          id: s.id,
          name: s.name,
          href: `/skus/${s.id}`,
          category: s.category,
          costUsd: s.cost_usd,
          costKrw,
          salePrice: s.sale_price,
          net: profit.net,
          marginRate: profit.marginRate,
          thumb: { type: "single", url: s.image_url },
        });
      }
    }
    if (showSet) {
      for (const set of sets) {
        const costUsd = set.set_items.reduce((a, i) => a + i.sku.cost_usd * i.quantity, 0);
        const costKrw = Math.round(costUsd * usdKrw);
        const profit = calcProfit({ salePrice: set.sale_price, costPrice: costKrw });
        out.push({
          kind: "set",
          id: set.id,
          name: set.name,
          href: `/sets/${set.id}`,
          category: null,
          costUsd,
          costKrw,
          salePrice: set.sale_price,
          net: profit.net,
          marginRate: profit.marginRate,
          thumb: { type: "collage", urls: set.set_items.map((i) => i.sku.image_url) },
        });
      }
    }
    const filtered = out.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));
    const kindRank = (k: "sku" | "set") => (k === "set" ? 0 : 1);
    filtered.sort((a, b) => {
      // Always group by kind first: sets on top, then SKUs.
      const k = kindRank(a.kind) - kindRank(b.kind);
      if (k !== 0) return k;
      const dir = desc ? -1 : 1;
      switch (sortKey) {
        case "name":
          return a.name.localeCompare(b.name) * dir;
        case "cost":
          return (a.costUsd - b.costUsd) * dir;
        case "sale":
          return (a.salePrice - b.salePrice) * dir;
        case "margin":
          return (a.marginRate - b.marginRate) * dir;
        case "profit":
          return (a.net - b.net) * dir;
        case "kind":
          return 0; // already grouped
      }
    });
    return filtered;
  }, [skus, sets, showSku, showSet, search, sortKey, desc, usdKrw]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-base">
          <Search className="h-5 w-5 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="이름 검색…"
            className="bg-transparent outline-none"
          />
        </div>
        <div className="flex items-center gap-4 text-base">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showSku}
              onChange={(e) => setShowSku(e.target.checked)}
              className="h-4 w-4 accent-neutral-900"
            />
            <Package className="h-4 w-4" /> SKU
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showSet}
              onChange={(e) => setShowSet(e.target.checked)}
              className="h-4 w-4 accent-neutral-900"
            />
            <Boxes className="h-4 w-4" /> 세트
          </label>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-base text-neutral-500">
          표시할 항목이 없습니다.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <table className="w-full text-base">
            <thead className="bg-neutral-50 text-sm uppercase text-neutral-500">
              <tr>
                <th className="px-6 py-4 text-left">이미지</th>
                <Th label="유형" k="kind" cur={sortKey} desc={desc} onClick={toggleSort} />
                <Th label="이름" k="name" cur={sortKey} desc={desc} onClick={toggleSort} />
                <Th label="원가" k="cost" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
                <Th label="판매가" k="sale" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
                <Th label="마진율" k="margin" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
                <Th label="프로핏" k="profit" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.kind}-${r.id}`} className="border-t border-neutral-100 hover:bg-neutral-50">
                  <td className="px-6 py-5">
                    {r.thumb.type === "single" ? (
                      r.thumb.url ? (
                        <Image
                          src={r.thumb.url}
                          alt={r.name}
                          width={72}
                          height={72}
                          style={{ width: 72, height: 72 }}
                          className="rounded-lg object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="h-[72px] w-[72px] rounded-lg bg-neutral-100" />
                      )
                    ) : (
                      <SetThumbCollage images={r.thumb.urls} alt={r.name} size={72} />
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                        r.kind === "sku"
                          ? "bg-sky-100 text-sky-700"
                          : "bg-violet-100 text-violet-700"
                      }`}
                    >
                      {r.kind === "sku" ? <Package className="h-3 w-3" /> : <Boxes className="h-3 w-3" />}
                      {r.kind === "sku" ? "SKU" : "세트"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <Link href={r.href} className="text-lg font-semibold hover:underline">
                      {r.name}
                    </Link>
                    {r.category && (
                      <div className="mt-1">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE[r.category]}`}>
                          {CATEGORY_LABELS[r.category]}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right text-neutral-500">
                    <div className="text-base">${r.costUsd.toFixed(2)}</div>
                    <div className="text-sm text-neutral-400">{formatKRW(r.costKrw)}</div>
                  </td>
                  <td className="px-6 py-5 text-right">{formatKRW(r.salePrice)}</td>
                  <td className="px-6 py-5 text-right text-neutral-500">{(r.marginRate * 100).toFixed(1)}%</td>
                  <td className="px-6 py-5 text-right">
                    <ProfitBadge net={r.net} marginRate={r.marginRate} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({
  label,
  k,
  cur,
  desc,
  onClick,
  align = "left",
}: {
  label: string;
  k: SortKey;
  cur: SortKey;
  desc: boolean;
  onClick: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = cur === k;
  return (
    <th className={`px-6 py-4 ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        onClick={() => onClick(k)}
        className={`inline-flex items-center gap-1 whitespace-nowrap ${active ? "text-neutral-900" : ""}`}
      >
        {label} <ArrowUpDown className="h-3 w-3" />
        {active && <span className="text-xs">{desc ? "↓" : "↑"}</span>}
      </button>
    </th>
  );
}
