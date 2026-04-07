"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { Sku, Platform } from "@/lib/types";
import { useSimulatorStore, type SimItem } from "@/stores/useSimulatorStore";
import { useFxStore } from "@/stores/useFxStore";
import { createClient } from "@/lib/supabase/client";
import { calcProfitTiers } from "@/lib/profit";
import { formatKRW, formatPct } from "@/lib/utils";
import { SkuPool, SkuCardContent } from "./SkuPool";
import { SetCanvas } from "./SetCanvas";
import { DraftPicker } from "./DraftPicker";
import { Save, RotateCcw } from "lucide-react";

export interface DraftSet {
  id: string;
  name: string;
  sale_price: number;
  set_items: {
    quantity: number;
    sku: { id: string; name: string; image_url: string | null; cost_usd: number };
  }[];
}

interface Props {
  skus: Sku[];
  platforms: Platform[];
  drafts: DraftSet[];
}

export function SetSimulator({ skus, platforms, drafts }: Props) {
  const router = useRouter();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const usdKrw = useFxStore((s) => s.usdKrw);

  const {
    editingDraftId,
    name,
    items,
    salePrice,
    platformFeeRate,
    setName,
    add,
    remove,
    setQuantity,
    setSalePrice,
    setPlatformFeeRate,
    loadDraft,
    reset,
  } = useSimulatorStore();

  const [busy, setBusy] = useState<"draft" | "save" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeSku = activeId ? skus.find((s) => s.id === activeId) ?? null : null;

  const totalCostUsd = items.reduce((acc, i) => acc + i.costUsd * i.quantity, 0);
  const totalCostKrw = Math.round(totalCostUsd * usdKrw);
  const tiers = calcProfitTiers({ salePrice, costPrice: totalCostKrw, feeRate: platformFeeRate });

  function addSkuById(skuId: string) {
    const s = skus.find((x) => x.id === skuId);
    if (!s) return;
    const item: Omit<SimItem, "quantity"> = {
      skuId: s.id,
      name: s.name,
      imageUrl: s.image_url,
      costUsd: s.cost_usd,
    };
    add(item);
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }
  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    if (e.over?.id === "set-canvas" && typeof e.active.id === "string") {
      addSkuById(e.active.id);
    }
  }
  function handleDragCancel() {
    setActiveId(null);
  }

  function loadDraftById(id: string) {
    const d = drafts.find((x) => x.id === id);
    if (!d) return;
    loadDraft({
      id: d.id,
      name: d.name,
      salePrice: d.sale_price,
      items: d.set_items.map((i) => ({
        skuId: i.sku.id,
        name: i.sku.name,
        imageUrl: i.sku.image_url,
        costUsd: i.sku.cost_usd,
        quantity: i.quantity,
      })),
    });
    setMsg(`"${d.name}" 불러옴`);
    setTimeout(() => setMsg(null), 1500);
  }

  async function persist(asDraft: boolean) {
    if (!name) return setError("세트 이름을 입력하세요");
    if (items.length === 0) return setError("SKU를 1개 이상 추가하세요");
    if (!asDraft && salePrice <= 0) return setError("판매가를 입력하세요");
    setBusy(asDraft ? "draft" : "save");
    setError(null);
    setMsg(null);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요합니다");

      let setId = editingDraftId;
      if (setId) {
        const { error: e1 } = await supabase
          .from("sets")
          .update({ name, sale_price: salePrice, is_draft: asDraft })
          .eq("id", setId);
        if (e1) throw e1;
        await supabase.from("set_items").delete().eq("set_id", setId);
      } else {
        const { data, error: e1 } = await supabase
          .from("sets")
          .insert({ name, sale_price: salePrice, is_draft: asDraft, user_id: user.id })
          .select()
          .single();
        if (e1) throw e1;
        setId = data.id;
      }

      const { error: e2 } = await supabase.from("set_items").insert(
        items.map((i) => ({ set_id: setId!, sku_id: i.skuId, quantity: i.quantity })),
      );
      if (e2) throw e2;

      if (asDraft) {
        setMsg("임시저장 완료");
        router.refresh();
      } else {
        reset();
        router.push("/products");
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류");
    } finally {
      setBusy(null);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <DraftPicker
          drafts={drafts}
          currentId={editingDraftId}
          onPick={loadDraftById}
          onNew={reset}
        />
        <div className="flex items-center gap-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-100"
          >
            <RotateCcw className="h-4 w-4" /> 초기화
          </button>
          <button
            onClick={() => persist(true)}
            disabled={busy !== null}
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 px-4 py-2 text-base font-medium hover:bg-neutral-100 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {busy === "draft" ? "저장 중..." : "임시저장"}
          </button>
          <button
            onClick={() => persist(false)}
            disabled={busy !== null}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-base font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            {busy === "save" ? "저장 중..." : "세트로 저장"}
          </button>
        </div>
      </div>

      {(error || msg) && (
        <div className={`rounded-lg px-4 py-2 text-base ${error ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>
          {error ?? msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SkuPool skus={skus} onAdd={addSkuById} activeId={activeId} />
        </div>
        <div className="lg:col-span-2">
          <SetCanvas
            name={name}
            salePrice={salePrice}
            items={items}
            totalCostUsd={totalCostUsd}
            totalCostKrw={totalCostKrw}
            tiers={tiers}
            platforms={platforms}
            platformFeeRate={platformFeeRate}
            onName={setName}
            onSalePrice={setSalePrice}
            onPlatformFeeRate={setPlatformFeeRate}
            onQty={setQuantity}
            onRemove={remove}
          />
        </div>
      </div>

      <p className="text-sm text-neutral-400">
        현재 환율 기준 ₩{usdKrw.toLocaleString()}/$1 · 마진율 {formatPct(tiers[0].marginRate)} · 순익 {formatKRW(tiers[0].net)}
      </p>

      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)" }}>
        {activeSku ? (
          <div className="pointer-events-none flex w-56 flex-col items-center gap-2 rounded-xl border border-neutral-900 bg-white p-3 shadow-2xl ring-2 ring-neutral-900">
            <SkuCardContent sku={activeSku} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
