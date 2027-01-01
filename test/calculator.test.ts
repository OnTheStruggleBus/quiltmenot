import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calculateCut } from "../src/plan/calculator.js";
import { matchExact } from "../src/dies/match.js";
import { planYardage } from "../src/plan/yardage.js";
import { Rational } from "../src/geometry/rational.js";
import { preflightRounding } from "../src/plan/rounding.js";
import type { DieRecord } from "../src/dies/record.js";

const die = JSON.parse(
  readFileSync(new URL("../fixtures/dies/diesystem1-55710.json", import.meta.url), "utf8"),
) as DieRecord;

describe("N02 metric allowance is not silent substitution", () => {
  it("keeps a 6 mm allowance exact and rejects the 1/4-inch die profile", () => {
    const result = calculateCut({
      method: "square-rectangle-strip",
      finishedWidthIn: "2/1",
      finishedHeightIn: "4/1",
      allowance: { value: "6", unit: "mm" },
      requiredPieces: 18,
      usableWof: { value: "40", unit: "in" },
      contingencyPercent: 10,
      purchaseIncrement: { value: "1/8", unit: "yd" },
    });
    expect(result.allowanceIn.toString()).toBe("30/127");
    expect(result.allowanceIn.equals(Rational.parse("1/4"))).toBe(false);

    const match = matchExact(
      {
        family: "hst",
        canonicalParameters: { finishedSquareIn: "4/1" },
        seamAllowanceIn: result.allowanceIn.toString(),
        requiredHandedness: "achiral",
      },
      [die],
    );
    expect(match).toBeNull();
  });

  it("rejects traditional triangle formulas for non-quarter-inch allowances", () => {
    expect(() =>
      calculateCut({
        method: "hst-two-at-a-time",
        finishedSquareIn: "4/1",
        allowance: { value: "6", unit: "mm" },
        requiredPieces: 8,
        usableWof: { value: "40", unit: "in" },
        contingencyPercent: 10,
        purchaseIncrement: { value: "1/8", unit: "yd" },
      }),
    ).toThrow(RangeError);
  });
});

describe("N03 S01 dual-unit cut calculation", () => {
  const result = calculateCut({
    method: "square-rectangle-strip",
    finishedWidthIn: "2/1",
    finishedHeightIn: "4/1",
    allowance: { value: "1/4", unit: "in" },
    requiredPieces: 18,
    usableWof: { value: "40", unit: "in" },
    contingencyPercent: 10,
    purchaseIncrement: { value: "1/8", unit: "yd" },
  });

  it("returns the canonical S01 numbers through the calculator", () => {
    expect(result.cutDimension).toEqual({
      widthIn: Rational.parse("5/2"),
      heightIn: Rational.parse("9/2"),
      measurementKind: "rotary-cut-outline",
    });
    expect(result.strips.stripCount).toBe(3);
    expect(result.strips.actualSubcutsPerStrip).toEqual([8, 8, 2]);
    expect(result.strips.requiredPieces).toBe(18);
    expect(result.yardage.beforeContingencyIn.toString()).toBe("15/2");
    expect(result.yardage.afterContingencyIn.toString()).toBe("33/4");
    expect(result.yardage.purchase).toEqual({ value: Rational.parse("1/4"), unit: "yd" });
    expect(result.yardage.purchaseLengthIn.toString()).toBe("9/1");
    expect(result.yardage.purchaseLengthM.toString()).toBe("1143/5000");
  });
});

describe("N04 metric purchase policy is a distinct computation", () => {
  const imperial = planYardage({
    requiredLengthIn: Rational.parse("15/2"),
    contingencyPercent: 10,
    purchaseIncrement: { value: "1/8", unit: "yd" },
  });
  const metric = planYardage({
    requiredLengthIn: Rational.parse("15/2"),
    contingencyPercent: 10,
    purchaseIncrement: { value: "0.25", unit: "m" },
  });

  it("recomputes upward from the exact metric requirement", () => {
    expect(metric.afterContingencyIn.toString()).toBe("33/4");
    expect(metric.purchase.value.toString()).toBe("1/4");
    expect(metric.purchase.unit).toBe("m");
    expect(metric.purchaseLengthM.toString()).toBe("1/4");
    expect(metric.purchaseLengthIn.toString()).toBe("1250/127");
  });

  it("is not labelled as exactly 1/4 yard", () => {
    expect(metric.purchaseLengthM.equals(imperial.purchaseLengthM)).toBe(false);
    expect(imperial.purchaseLengthM.toString()).toBe("1143/5000");
  });
});

describe("E04 accumulated rounding failure and alternative", () => {
  const preflight = preflightRounding({
    pieceCount: 7,
    blockSizeIn: "10/1",
    allowanceIn: "1/4",
    rulerIncrementIn: "1/8",
    errorBudgetIn: "1/16",
  });

  it("predicts a 9 5/8-inch assembled width and blocks the chart", () => {
    expect(preflight.roundedCutIn.toString()).toBe("15/8");
    expect(preflight.assembledIn.toString()).toBe("77/8");
    expect(preflight.accumulatedErrorIn.toString()).toBe("3/8");
    expect(preflight.withinBudget).toBe(false);
  });

  it("offers exact output and a ruler-friendly 10 1/2-inch alternative", () => {
    expect(preflight.suggestions).toContain("exact-values");
    expect(preflight.suggestions).toContain("true-scale-templates");
    expect(preflight.rulerFriendlyBlockSizeIn?.toString()).toBe("21/2");
  });

  it("passes pieces that already land on the ruler", () => {
    const clean = preflightRounding({
      pieceCount: 4,
      blockSizeIn: "10/1",
      allowanceIn: "1/4",
      rulerIncrementIn: "1/8",
      errorBudgetIn: "1/16",
    });
    expect(clean.accumulatedErrorIn.toString()).toBe("0/1");
    expect(clean.withinBudget).toBe(true);
    expect(clean.suggestions).toEqual([]);
  });
});
