"use client";

import Image from "next/image";
import { useDroppable } from "@dnd-kit/core";
import type { Platform } from "@/lib/types";
import type { SimItem } from "@/stores/useSimulatorStore";
import { formatKRW, formatPct } from "@/lib/utils";
import { Trash2, Minus, Plus, Inbox } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";

interface Tier {
  discount: number;
  gross: number;
  vatExcluded: number;
  fee: number;
  net: number;
  marginRate: number;
}

interface Props {
  name: string;
  salePrice: number;
  items: SimItem[];
  totalCostUsd: number;
  totalCostKrw: number;
  tiers: Tier[];
  platforms: Platform[];
  platformFeeRate: number;
  onName: (s: string) => void;
  onSalePrice: (n: number) => void;
  onPlatformFeeRate: (n: number) => void;
  onQty: (skuId: string, q: number) => void;
  onRemove: (skuId: string) => void;
}

export function SetCanvas(props: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: "set-canvas" });
  const {
    name, salePrice, items, totalCostUsd, totalCostKrw, tiers, platforms, platformFeeRate,
    onName, onSalePrice, onPlatformFeeRate, onQty, onRemove,
  } = props;

  return (
    <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <input
        value={name}
        onChange={(e) => onName(e.target.value)}
        placeholder="세트 이름"
        className="w-full border-b-2 border-neutral-200 bg-transparent pb-2 text-xl font-semibold outline-none focus:border-neutral-900"
      />

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="text-sm text-neutral-500">판매가 (KRW)</label>
          <NumberInput
            value={salePrice}
            onChange={onSalePrice}
            placeholder="0"
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-base outline-none focus:border-neutral-900"
          />
        </div>
        <div>
          <label className="text-sm text-neutral-500">플랫폼 수수료</label>
          <div className="mt-1 flex gap-2">
            <select
              value={platforms.some((p) => p.fee_rate === platformFeeRate) || platformFeeRate === 0 ? platformFeeRate : ""}
              onChange={(e) => onPlatformFeeRate(Number(e.target.value))}
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-base"
            >
              <option value={0}>없음 (0%)</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.fee_rate}>
                  {p.name} ({formatPct(p.fee_rate)})
                </option>
              ))}
              {!platforms.some((p) => p.fee_rate === platformFeeRate) && platformFeeRate !== 0 && (
                <option value={platformFeeRate}>직접 입력</option>
              )}
            </select>
            <div className="flex w-28 items-center gap-1 rounded-lg border border-neutral-300 px-3 py-2">
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={platformFeeRate ? (platformFeeRate * 100).toString() : ""}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  onPlatformFeeRate(Number.isFinite(v) ? Math.max(0, Math.min(100, v)) / 100 : 0);
                }}
                placeholder="0"
                className="w-full bg-transparent text-base outline-none"
              />
              <span className="text-base text-neutral-500">%</span>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`min-h-[120px] rounded-xl border-2 border-dashed p-4 transition-colors ${
          isOver
            ? "border-neutral-900 bg-neutral-50"
            : "border-neutral-300"
        }`}
      >
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-6 text-neutral-400">
            <Inbox className="h-8 w-8" />
            <p className="text-sm">SKU를 끌어오거나 클릭하여 추가</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((i) => (
              <li
                key={i.skuId}
                className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-2 transition hover:border-neutral-400"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                  {i.imageUrl && <Image src={i.imageUrl} alt={i.name} fill className="object-cover" unoptimized />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-base font-medium">{i.name}</div>
                  <div className="text-sm text-neutral-500">${i.costUsd.toFixed(2)}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onQty(i.skuId, Math.max(1, i.quantity - 1))}
                    className="rounded p-1 hover:bg-neutral-100"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-sm font-medium">{i.quantity}</span>
                  <button onClick={() => onQty(i.skuId, i.quantity + 1)} className="rounded p-1 hover:bg-neutral-100">
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => onRemove(i.skuId)}
                    className="ml-1 rounded p-1 text-neutral-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl bg-neutral-50 p-3 text-right text-sm">
        <div className="text-neutral-500">
          총 원가 <span className="font-semibold text-neutral-900">${totalCostUsd.toFixed(2)}</span>
          <span className="ml-2 text-neutral-400">({formatKRW(totalCostKrw)})</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {tiers.map((t) => {
          const pos = t.net >= 0;
          return (
            <div
              key={t.discount}
              className="rounded-xl border border-neutral-200 bg-neutral-50 p-3"
            >
              <div className="text-xs font-medium text-neutral-500">{formatPct(t.discount)} 할인</div>
              <div className="text-xs text-neutral-400">
                {formatKRW(t.gross)} → {formatKRW(t.vatExcluded)}
              </div>
              <div className={`mt-1 text-lg font-bold ${pos ? "text-emerald-600" : "text-red-600"}`}>
                {formatKRW(t.net)}
              </div>
              <div className={`text-xs ${pos ? "text-emerald-600/80" : "text-red-600/80"}`}>
                {formatPct(t.marginRate)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
