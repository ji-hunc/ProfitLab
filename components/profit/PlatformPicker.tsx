"use client";

import type { Platform } from "@/lib/types";
import { calcProfit } from "@/lib/profit";
import { ProfitBadge } from "./ProfitBadge";
import { formatPct } from "@/lib/utils";

interface Props {
  platforms: Platform[];
  salePrice: number;
  costPrice: number;
  feeRate: number;
  onFeeRate: (rate: number) => void;
}

export function PlatformPicker({ platforms, salePrice, costPrice, feeRate, onFeeRate }: Props) {
  const profit = calcProfit({ salePrice, costPrice, feeRate });
  const matchedPlatform = platforms.find((p) => p.fee_rate === feeRate);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold">플랫폼 / 수수료</h3>
        <ProfitBadge net={profit.net} marginRate={profit.marginRate} />
      </div>

      <div className="space-y-3">
        {platforms.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Chip active={feeRate === 0} onClick={() => onFeeRate(0)} label="없음 (0%)" />
            {platforms.map((p) => (
              <Chip
                key={p.id}
                active={matchedPlatform?.id === p.id}
                onClick={() => onFeeRate(p.fee_rate)}
                label={`${p.name} ${formatPct(p.fee_rate)}`}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <label className="text-sm text-neutral-500">직접 입력</label>
          <div className="flex w-32 items-center gap-1 rounded-lg border border-neutral-300 px-3 py-2">
            <input
              type="number"
              step="0.1"
              min={0}
              max={100}
              value={feeRate ? (feeRate * 100).toString() : ""}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFeeRate(Number.isFinite(v) ? Math.max(0, Math.min(100, v)) / 100 : 0);
              }}
              placeholder="0"
              className="w-full bg-transparent text-base outline-none"
            />
            <span className="text-base text-neutral-500">%</span>
          </div>
          {!matchedPlatform && feeRate > 0 && (
            <span className="text-xs text-neutral-400">사용자 정의 적용 중</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-neutral-900 text-white"
          : "border border-neutral-300 text-neutral-600 hover:bg-neutral-100"
      }`}
    >
      {label}
    </button>
  );
}
