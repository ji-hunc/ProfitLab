"use client";

import { useFxStore } from "@/stores/useFxStore";
import { NumberInput } from "@/components/ui/NumberInput";
import { DollarSign } from "lucide-react";

export function FxRateInput() {
  const { usdKrw, setRate } = useFxStore();
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <DollarSign className="h-4 w-4" /> 기준 환율 (USD → KRW)
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-semibold">₩</span>
        <NumberInput
          value={usdKrw}
          onChange={setRate}
          className="w-32 border-b-2 border-neutral-300 bg-transparent text-2xl font-semibold outline-none focus:border-neutral-900"
        />
        <span className="text-base text-neutral-500">/ $1</span>
      </div>
      <p className="mt-2 text-xs text-neutral-400">
        모든 페이지의 USD 원가가 이 환율로 환산되어 프로핏이 계산됩니다.
      </p>
    </div>
  );
}
