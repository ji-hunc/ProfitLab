import type { SkuCategory } from "./types";

export const CATEGORY_LABELS: Record<SkuCategory, string> = {
  regular: "정제품",
  deluxe_sample: "디럭스 샘플",
  sachet_sample: "사셰 샘플",
  tester: "테스터",
  posm: "POSM",
};

export const CATEGORY_ORDER: SkuCategory[] = [
  "regular",
  "deluxe_sample",
  "sachet_sample",
  "tester",
  "posm",
];

export const CATEGORY_BADGE: Record<SkuCategory, string> = {
  regular: "bg-emerald-100 text-emerald-700",
  deluxe_sample: "bg-amber-100 text-amber-700",
  sachet_sample: "bg-sky-100 text-sky-700",
  tester: "bg-violet-100 text-violet-700",
  posm: "bg-neutral-200 text-neutral-700",
};

/** Try to map a free-form Excel cell value to a SkuCategory. */
export function parseCategory(input: unknown): SkuCategory {
  if (!input) return "regular";
  const s = String(input).trim().toLowerCase().replace(/\s+/g, "");
  const map: Record<string, SkuCategory> = {
    regular: "regular",
    정제품: "regular",
    deluxesample: "deluxe_sample",
    deluxe_sample: "deluxe_sample",
    디럭스: "deluxe_sample",
    디럭스샘플: "deluxe_sample",
    sachetsample: "sachet_sample",
    sachet_sample: "sachet_sample",
    사셰: "sachet_sample",
    사셰샘플: "sachet_sample",
    tester: "tester",
    테스터: "tester",
    posm: "posm",
  };
  return map[s] ?? "regular";
}
