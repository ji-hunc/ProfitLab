"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { calcProfit } from "@/lib/profit";
import { useFxStore } from "@/stores/useFxStore";
import { ProfitBadge } from "@/components/profit/ProfitBadge";
import { SetThumbCollage } from "./SetThumbCollage";
import { formatKRW } from "@/lib/utils";
import { ArrowUpDown } from "lucide-react";

interface SetItemSku {
  quantity: number;
  sku: { id: string; name: string; image_url: string | null; cost_usd: number };
}

export interface SetWithItems {
  id: string;
  name: string;
  sale_price: number;
  set_items: SetItemSku[];
}

type Key = "name" | "sale" | "profit";

export function SetTable({ sets }: { sets: SetWithItems[] }) {
  const usdKrw = useFxStore((s) => s.usdKrw);
  const [sortKey, setSortKey] = useState<Key>("profit");
  const [desc, setDesc] = useState(true);

  const rows = useMemo(() => {
    const enriched = sets.map((s) => {
      const totalCostUsd = s.set_items.reduce((acc, it) => acc + it.sku.cost_usd * it.quantity, 0);
      const costKrw = Math.round(totalCostUsd * usdKrw);
      const profit = calcProfit({ salePrice: s.sale_price, costPrice: costKrw });
      return { set: s, costKrw, profit };
    });
    enriched.sort((a, b) => {
      const dir = desc ? -1 : 1;
      switch (sortKey) {
        case "name":
          return a.set.name.localeCompare(b.set.name) * dir;
        case "sale":
          return (a.set.sale_price - b.set.sale_price) * dir;
        case "profit":
          return (a.profit.net - b.profit.net) * dir;
      }
    });
    return enriched;
  }, [sets, usdKrw, sortKey, desc]);

  function toggleSort(k: Key) {
    if (sortKey === k) setDesc(!desc);
    else {
      setSortKey(k);
      setDesc(true);
    }
  }

  if (sets.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-base text-neutral-500 dark:border-neutral-700">
        아직 세트가 없습니다.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <table className="w-full text-base">
        <thead className="bg-neutral-50 text-sm uppercase text-neutral-500 dark:bg-neutral-950">
          <tr>
            <th className="px-6 py-4 text-left">구성</th>
            <Th label="이름" k="name" cur={sortKey} desc={desc} onClick={toggleSort} />
            <th className="px-6 py-4 text-right">SKU 수</th>
            <th className="px-6 py-4 text-right">총 원가</th>
            <Th label="판매가" k="sale" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
            <Th label="프로핏" k="profit" cur={sortKey} desc={desc} onClick={toggleSort} align="right" />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ set, costKrw, profit }) => (
            <tr
              key={set.id}
              className="border-t border-neutral-100 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-950"
            >
              <td className="px-6 py-5">
                <SetThumbCollage
                  images={set.set_items.map((i) => i.sku.image_url)}
                  alt={set.name}
                  size={72}
                />
              </td>
              <td className="px-6 py-5">
                <Link href={`/sets/${set.id}`} className="text-lg font-semibold hover:underline">
                  {set.name}
                </Link>
              </td>
              <td className="px-6 py-5 text-right text-neutral-500">{set.set_items.length}</td>
              <td className="px-6 py-5 text-right text-neutral-500">{formatKRW(costKrw)}</td>
              <td className="px-6 py-5 text-right">{formatKRW(set.sale_price)}</td>
              <td className="px-6 py-5 text-right">
                <ProfitBadge net={profit.net} marginRate={profit.marginRate} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
  k: Key;
  cur: Key;
  desc: boolean;
  onClick: (k: Key) => void;
  align?: "left" | "right";
}) {
  const active = cur === k;
  return (
    <th className={`px-6 py-4 ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        onClick={() => onClick(k)}
        className={`inline-flex items-center gap-1 ${active ? "text-neutral-900 dark:text-white" : ""}`}
      >
        {label} <ArrowUpDown className="h-3 w-3" />
        {active && <span className="text-xs">{desc ? "↓" : "↑"}</span>}
      </button>
    </th>
  );
}
