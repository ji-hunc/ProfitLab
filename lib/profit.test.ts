import { describe, it, expect } from "vitest";
import { calcProfit, calcProfitTiers, sumSetCost } from "./profit";

describe("calcProfit", () => {
  it("no discount, no fee", () => {
    const r = calcProfit({ salePrice: 10000, costPrice: 6000 });
    expect(r.gross).toBe(10000);
    expect(r.fee).toBe(0);
    expect(r.net).toBe(4000);
    expect(r.marginRate).toBeCloseTo(0.4);
  });

  it("with platform fee", () => {
    const r = calcProfit({ salePrice: 10000, costPrice: 6000, feeRate: 0.1 });
    expect(r.fee).toBe(1000);
    expect(r.net).toBe(3000);
    expect(r.marginRate).toBeCloseTo(0.3);
  });

  it("with discount", () => {
    const r = calcProfit({ salePrice: 10000, costPrice: 6000, discount: 0.3 });
    expect(r.gross).toBe(7000);
    expect(r.net).toBe(1000);
  });

  it("negative margin when cost > revenue", () => {
    const r = calcProfit({ salePrice: 5000, costPrice: 6000, feeRate: 0.1 });
    expect(r.net).toBeLessThan(0);
    expect(r.marginRate).toBeLessThan(0);
  });

  it("clamps invalid rates", () => {
    const r = calcProfit({ salePrice: 1000, costPrice: 0, feeRate: 2, discount: -1 });
    expect(r.gross).toBe(1000);
    expect(r.fee).toBe(1000);
  });

  it("zero salePrice → zero margin (no NaN)", () => {
    const r = calcProfit({ salePrice: 0, costPrice: 0 });
    expect(r.marginRate).toBe(0);
  });
});

describe("calcProfitTiers", () => {
  it("returns 4 tiers by default", () => {
    const tiers = calcProfitTiers({ salePrice: 10000, costPrice: 5000, feeRate: 0.1 });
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
