/**
 * Profit calculation — pure functions only.
 * Money: integer KRW. Percentages: 0..1 decimals.
 */

export interface ProfitInput {
  /** sticker price (KRW, integer) */
  salePrice: number;
  /** cost (KRW, integer) — for sets, sum of components */
  costPrice: number;
  /** platform fee rate, 0..1 */
  feeRate?: number;
  /** discount rate applied to salePrice, 0..1 */
  discount?: number;
}

export interface ProfitResult {
  gross: number;        // discounted sale price (revenue)
  fee: number;          // platform fee (KRW)
  net: number;          // profit after cost & fee (KRW)
  marginRate: number;   // net / gross, 0 if gross is 0
}

const round = (n: number) => Math.round(n);

export function calcProfit(input: ProfitInput): ProfitResult {
  const discount = clamp01(input.discount ?? 0);
  const feeRate = clamp01(input.feeRate ?? 0);
  const gross = round(input.salePrice * (1 - discount));
  const fee = round(gross * feeRate);
  const net = gross - fee - input.costPrice;
  const marginRate = gross === 0 ? 0 : net / gross;
  return { gross, fee, net, marginRate };
}

/** Compute profit at multiple discount rates (default 0/10/20/30%). */
export function calcProfitTiers(
  base: Omit<ProfitInput, "discount">,
  tiers: number[] = [0, 0.1, 0.2, 0.3],
): Array<ProfitResult & { discount: number }> {
  return tiers.map((d) => ({ discount: d, ...calcProfit({ ...base, discount: d }) }));
}

/** Sum SKU costs for a set. */
export interface SetComponent {
  costPrice: number;
  quantity: number;
}
export function sumSetCost(items: SetComponent[]): number {
  return items.reduce((acc, it) => acc + it.costPrice * it.quantity, 0);
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}
