"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { createClient } from "@/lib/supabase/client";
import { parseCategory, CATEGORY_LABELS } from "@/lib/categories";
import type { SkuCategory } from "@/lib/types";
import { Upload, FileSpreadsheet } from "lucide-react";

interface ParsedRow {
  name: string;
  cost_usd: number;
  sale_price: number;
  category: SkuCategory;
}

const KEYS_NAME = ["name", "상품명", "이름", "product", "product_name"];
const KEYS_COST = ["cost_usd", "원가", "원가(달러)", "원가(usd)", "cost", "cost_price"];
const KEYS_SALE = ["sale_price", "판매가", "판매가(원)", "판매가(krw)", "price"];
const KEYS_CATEGORY = ["category", "카테고리", "분류", "type"];

function pick(row: Record<string, unknown>, keys: string[]): unknown {
  for (const k of Object.keys(row)) {
    if (keys.includes(k.toLowerCase().replace(/\s+/g, ""))) return row[k];
  }
  return undefined;
}

export function SkuBulkImport() {
  const router = useRouter();
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [filename, setFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setFilename(file.name);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf);
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      const parsed: ParsedRow[] = [];
      for (const r of json) {
        const name = String(pick(r, KEYS_NAME) ?? "").trim();
        const costRaw = pick(r, KEYS_COST);
        const saleRaw = pick(r, KEYS_SALE);
        if (!name) continue;
        const cost_usd = Number(String(costRaw).replace(/[^\d.-]/g, "")) || 0;
        const sale_price = Math.round(Number(String(saleRaw).replace(/[^\d.-]/g, "")) || 0);
        const category = parseCategory(pick(r, KEYS_CATEGORY));
        parsed.push({ name, cost_usd, sale_price, category });
      }
      if (parsed.length === 0) {
        setError("유효한 행이 없습니다. 컬럼명: 상품명 / 원가 / 판매가");
        return;
      }
      setRows(parsed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "파싱 오류");
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("로그인이 필요합니다");
      const payload = rows.map((r) => ({
        ...r,
        user_id: user.id,
        stock: 0,
        sku_code: null,
        memo: null,
        image_url: null,
        default_platform_id: null,
      }));
      const { error: insErr } = await supabase.from("skus").insert(payload);
      if (insErr) throw insErr;
      router.push("/skus");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 오류");
    } finally {
      setSaving(false);
    }
  }

  function downloadTemplate() {
    const ws = XLSX.utils.json_to_sheet([
      { 상품명: "예시 상품", 원가: 12.5, 판매가: 25000, 카테고리: "정제품" },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SKUs");
    XLSX.writeFile(wb, "profitlab-sku-template.xlsx");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 dark:border-neutral-800 dark:bg-neutral-900">
        <h2 className="text-base font-semibold">엑셀 파일 업로드</h2>
        <p className="mt-1 text-sm text-neutral-500">
          컬럼: <span className="font-mono">상품명 / 원가 / 판매가</span> (한글/영문 모두 인식)
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-base font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200">
            <Upload className="h-4 w-4" /> 파일 선택
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>
          <button
            onClick={downloadTemplate}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-3 text-base hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-950"
          >
            <FileSpreadsheet className="h-4 w-4" /> 템플릿 다운로드
          </button>
          {filename && <span className="text-sm text-neutral-500">{filename}</span>}
        </div>

        {error && <p className="mt-3 text-base text-red-500">{error}</p>}
      </div>

      {rows.length > 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4 dark:border-neutral-800">
            <h3 className="text-base font-semibold">미리보기 ({rows.length}건)</h3>
            <button
              onClick={save}
              disabled={saving}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-base font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {saving ? "저장 중..." : `${rows.length}건 저장`}
            </button>
          </div>
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-base">
              <thead className="bg-neutral-50 text-sm uppercase text-neutral-500 dark:bg-neutral-950">
                <tr>
                  <th className="px-6 py-3 text-left">상품명</th>
                  <th className="px-6 py-3 text-left">카테고리</th>
                  <th className="px-6 py-3 text-right">원가 (USD)</th>
                  <th className="px-6 py-3 text-right">판매가 (KRW)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-neutral-100 dark:border-neutral-800">
                    <td className="px-6 py-3">{r.name}</td>
                    <td className="px-6 py-3 text-neutral-500">{CATEGORY_LABELS[r.category]}</td>
                    <td className="px-6 py-3 text-right">${r.cost_usd.toFixed(2)}</td>
                    <td className="px-6 py-3 text-right">{r.sale_price.toLocaleString()}원</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
