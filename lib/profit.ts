/**
 * Profit calculation — pure functions only.
 * Money: integer KRW. Percentages: 0..1 decimals.
 *
 * VAT rule: Korean VAT is included in salePrice.
 * vatExcluded = price - ROUND(price * 10/110, 0)
 * Profit is always calculated from the VAT-excluded amount.
 */

export interface ProfitInput {
  /** sticker price (KRW, integer, VAT included) */
  salePrice: number;
  /** cost (KRW, integer) — for sets, sum of components */
  costPrice: number;
  /** platform fee rate, 0..1 */
  feeRate?: number;
  /** discount rate applied to salePrice, 0..1 */
  discount?: number;
}

export interface ProfitResult {
  /** discounted sale price — what the customer pays (VAT included) */
  gross: number;
  /** VAT-excluded amount after discount — profit calculation base */
  vatExcluded: number;
  /** platform fee (KRW, calculated on vatExcluded) */
  fee: number;
  /** profit after VAT, cost & fee (KRW) */
  net: number;
  /** net / vatExcluded, 0 if vatExcluded is 0 */
  marginRate: number;
}

const round = (n: number) => Math.round(n);

/** Remove VAT from a KRW price: price - ROUND(price * 10/110, 0) */
export function excludeVat(price: number): number {
  return price - round(price * 10 / 110);
}

export function calcProfit(input: ProfitInput): ProfitResult {
  const discount = clamp01(input.discount ?? 0);
  const feeRate = clamp01(input.feeRate ?? 0);
  const gross = round(input.salePrice * (1 - discount));
  const vatExcluded = excludeVat(gross);
  const fee = round(vatExcluded * feeRate);
  const net = vatExcluded - fee - input.costPrice;
  const marginRate = vatExcluded === 0 ? 0 : net / vatExcluded;
  return { gross, fee, vatExcluded, net, marginRate };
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
