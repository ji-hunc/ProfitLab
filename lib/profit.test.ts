import { describe, it, expect } from "vitest";
import { calcProfit, calcProfitTiers, sumSetCost, excludeVat } from "./profit";

describe("excludeVat", () => {
  it("210,000 → 190,909", () => {
    expect(excludeVat(210_000)).toBe(190_909);
  });
  it("0 → 0", () => {
    expect(excludeVat(0)).toBe(0);
  });
  it("110 → 100", () => {
    expect(excludeVat(110)).toBe(100);
  });
});

describe("calcProfit", () => {
  it("no discount, no fee — uses vatExcluded for profit", () => {
    // sale 110,000 → vatExcluded 100,000 → net 100,000 - 60,000 = 40,000
    const r = calcProfit({ salePrice: 110_000, costPrice: 60_000 });
    expect(r.gross).toBe(110_000);
    expect(r.vatExcluded).toBe(100_000);
    expect(r.fee).toBe(0);
    expect(r.net).toBe(40_000);
    expect(r.marginRate).toBeCloseTo(0.4);
  });

  it("with platform fee on vatExcluded", () => {
    // sale 110,000 → vatExcluded 100,000 → fee 10,000 → net 100,000 - 10,000 - 60,000 = 30,000
    const r = calcProfit({ salePrice: 110_000, costPrice: 60_000, feeRate: 0.1 });
    expect(r.fee).toBe(10_000);
    expect(r.net).toBe(30_000);
    expect(r.marginRate).toBeCloseTo(0.3);
  });

  it("with discount", () => {
    // sale 210,000, 30% discount → gross 147,000 → vatExcluded 147,000 - round(147,000*10/110) = 133,636
    const r = calcProfit({ salePrice: 210_000, costPrice: 60_000, discount: 0.3 });
    expect(r.gross).toBe(147_000);
    expect(r.vatExcluded).toBe(133_636);
    expect(r.net).toBe(133_636 - 60_000);
  });

  it("negative margin when cost > vatExcluded revenue", () => {
    const r = calcProfit({ salePrice: 50_000, costPrice: 60_000, feeRate: 0.1 });
    expect(r.net).toBeLessThan(0);
    expect(r.marginRate).toBeLessThan(0);
  });

  it("clamps invalid rates", () => {
    const r = calcProfit({ salePrice: 1100, costPrice: 0, feeRate: 2, discount: -1 });
    expect(r.gross).toBe(1100);
    expect(r.vatExcluded).toBe(1000);
    expect(r.fee).toBe(1000); // 100% fee
  });

  it("zero salePrice → zero margin (no NaN)", () => {
    const r = calcProfit({ salePrice: 0, costPrice: 0 });
    expect(r.marginRate).toBe(0);
    expect(r.vatExcluded).toBe(0);
  });
});

describe("calcProfitTiers", () => {
  it("returns 4 tiers by default", () => {
    const tiers = calcProfitTiers({ salePrice: 110_000, costPrice: 50_000, feeRate: 0.1 });
    expect(tiers).toHaveLength(4);
    expect(tiers.map((t) => t.discount)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(tiers[0].net).toBeGreaterThan(tiers[3].net);
  });
});

describe("sumSetCost", () => {
  it("sums components", () => {
    expect(
      sumSetCost([
        { costPrice: 1000, quantity: 2 },
        { costPrice: 500, quantity: 3 },
      ]),
    ).toBe(3500);
  });
});
