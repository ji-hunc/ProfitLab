"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, FileText, FilePlus2 } from "lucide-react";
import { SetThumbCollage } from "./SetThumbCollage";
import { formatKRW } from "@/lib/utils";
import type { DraftSet } from "./SetSimulator";

interface Props {
  drafts: DraftSet[];
  currentId: string | null;
  onPick: (id: string) => void;
  onNew: () => void;
}

export function DraftPicker({ drafts, currentId, onPick, onNew }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = drafts.find((d) => d.id === currentId);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-base font-medium hover:bg-neutral-100"
      >
        <FileText className="h-4 w-4 text-neutral-500" />
        <span className="max-w-[200px] truncate">
          {current ? current.name || "(이름 없음)" : "임시저장 불러오기"}
        </span>
        <span className="text-sm text-neutral-400">({drafts.length})</span>
        <ChevronDown
          className={`h-4 w-4 text-neutral-500 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`absolute left-0 top-full z-20 mt-2 w-[420px] origin-top-left overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl transition-all duration-150 ${
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <div className="max-h-[480px] overflow-auto">
          <button
            onClick={() => {
              onNew();
              setOpen(false);
            }}
            className="flex w-full items-center gap-3 border-b border-neutral-100 px-4 py-3 text-left hover:bg-neutral-50"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 text-neutral-400">
              <FilePlus2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-semibold">새로 만들기</div>
              <div className="text-sm text-neutral-500">빈 캔버스에서 시작</div>
            </div>
          </button>

          {drafts.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              임시저장된 세트가 없습니다.
              <br />
              조합을 만든 뒤 &quot;임시저장&quot;을 눌러보세요.
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {drafts.map((d) => {
                const totalCostUsd = d.set_items.reduce(
                  (a, i) => a + i.sku.cost_usd * i.quantity,
                  0,
                );
                const isCurrent = currentId === d.id;
                return (
                  <li key={d.id}>
                    <button
                      onClick={() => {
                        onPick(d.id);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 ${
                        isCurrent ? "bg-neutral-50" : ""
                      }`}
                    >
                      <SetThumbCollage
                        images={d.set_items.map((i) => i.sku.image_url)}
                        alt={d.name}
                        size={56}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="line-clamp-1 text-base font-semibold">
                          {d.name || "(이름 없음)"}
                        </div>
                        <div className="mt-0.5 text-sm text-neutral-500">
                          SKU {d.set_items.length}개 · 원가 ${totalCostUsd.toFixed(2)}
                        </div>
                        <div className="mt-0.5 text-sm font-medium text-neutral-700">
                          판매가 {formatKRW(d.sale_price)}
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          편집 중
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
