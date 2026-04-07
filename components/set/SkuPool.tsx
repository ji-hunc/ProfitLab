"use client";

import { memo, useMemo, useState } from "react";
import Image from "next/image";
import { useDraggable } from "@dnd-kit/core";
import type { Sku, SkuCategory } from "@/lib/types";
import { CATEGORY_LABELS, CATEGORY_ORDER, CATEGORY_BADGE } from "@/lib/categories";
import { Search } from "lucide-react";

interface Props {
  skus: Sku[];
  onAdd: (skuId: string) => void;
  activeId: string | null;
}

export function SkuPool({ skus, onAdd, activeId }: Props) {
  const [search, setSearch] = useState("");
  const [enabled, setEnabled] = useState<Record<SkuCategory, boolean>>({
    regular: true,
    deluxe_sample: true,
    sachet_sample: true,
    tester: true,
    posm: true,
  });

  const filtered = useMemo(() => {
    const rank = (c: SkuCategory) => CATEGORY_ORDER.indexOf(c);
    return skus
      .filter(
        (s) => enabled[s.category] && s.name.toLowerCase().includes(search.toLowerCase()),
      )
      .sort((a, b) => {
        const r = rank(a.category) - rank(b.category);
        if (r !== 0) return r;
        return a.name.localeCompare(b.name);
      });
  }, [skus, enabled, search]);

  return (
    <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2">
        <Search className="h-5 w-5 text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="SKU 이름 검색…"
          className="w-full bg-transparent text-base outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORY_ORDER.map((c) => {
          const on = enabled[c];
          return (
            <label
              key={c}
              className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                on ? CATEGORY_BADGE[c] : "bg-neutral-100 text-neutral-400"
              }`}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={(e) => setEnabled({ ...enabled, [c]: e.target.checked })}
                className="h-3.5 w-3.5 accent-neutral-900"
              />
              {CATEGORY_LABELS[c]}
            </label>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-base text-neutral-400">표시할 SKU가 없습니다</div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <SkuCard key={s.id} sku={s} onAdd={onAdd} hidden={activeId === s.id} />
          ))}
        </div>
      )}
    </div>
  );
}

const SkuCard = memo(function SkuCard({
  sku,
  onAdd,
  hidden,
}: {
  sku: Sku;
  onAdd: (id: string) => void;
  hidden: boolean;
}) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: sku.id,
  });
  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onAdd(sku.id)}
      {...listeners}
      {...attributes}
      style={{ touchAction: "none", opacity: hidden ? 0.3 : 1 }}
      className="group flex flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-white p-3 text-left transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-md"
    >
      <SkuCardContent sku={sku} />
    </button>
  );
});

export const SkuCardContent = memo(function SkuCardContent({ sku }: { sku: Sku }) {
  return (
    <>
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100">
        {sku.image_url ? (
          <Image
            src={sku.image_url}
            alt={sku.name}
            width={240}
            height={240}
            className="h-full w-full object-cover"
            draggable={false}
            unoptimized
          />
        ) : null}
      </div>
      <div className="w-full">
        <div className="line-clamp-2 text-sm font-semibold">{sku.name}</div>
        <div className="mt-1 flex items-center justify-between">
          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${CATEGORY_BADGE[sku.category]}`}>
            {CATEGORY_LABELS[sku.category]}
          </span>
          <span className="text-xs text-neutral-500">${sku.cost_usd.toFixed(2)}</span>
        </div>
      </div>
    </>
  );
});
