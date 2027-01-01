import { describe, expect, it } from "vitest";
import { planMixedSubcuts, planStripSubcuts } from "../src/plan/strips.js";
import { planYardage } from "../src/plan/yardage.js";
import { planPassGroup, planPasses } from "../src/plan/passes.js";
import { buildStripInstructionPlan } from "../src/plan/instruction.js";
import { Rational } from "../src/geometry/rational.js";

describe("S01 18 rectangles, 2 x 4 inches finished", () => {
  const plan = planStripSubcuts({
    stripWidthIn: "5/2",
    subcutLengthIn: "9/2",
    requiredPieces: 18,
    usableWofIn: "40/1",
  });

  it("cuts at 2 1/2 x 4 1/2 and yields eight rectangles per strip", () => {
    expect(plan.stripWidthIn.toString()).toBe("5/2");
    expect(plan.subcutLengthIn.toString()).toBe("9/2");
    expect(plan.perStripCapacity).toBe(8);
  });

  it("requires three strips with actual subcuts 8 + 8 + 2", () => {
    expect(plan.stripCount).toBe(3);
    expect(plan.actualSubcutsPerStrip).toEqual([8, 8, 2]);
    expect(plan.requiredPieces).toBe(18);
    expect(plan.capacityPieces).toBe(24);
    expect(plan.unusedCapacityPieces).toBe(6);
  });

  it("fails closed when the subcut exceeds usable width", () => {
    expect(() =>
      planStripSubcuts({
        stripWidthIn: "5/2",
        subcutLengthIn: "41/1",
        requiredPieces: 1,
        usableWofIn: "40/1",
      }),
    ).toThrow(RangeError);
  });

  it("fails closed when the computed capacity exceeds the safe planning range", () => {
    expect(() =>
      planStripSubcuts({
        stripWidthIn: "5/2",
        subcutLengthIn: "1/1000000000000000000",
        requiredPieces: 1,
        usableWofIn: "999999999999999999/1",
      }),
    ).toThrow(RangeError);
  });
});

describe("Y01 S01 purchase rounding", () => {
  const yardage = planYardage({
    requiredLengthIn: Rational.parse("15/2"),
    contingencyPercent: 10,
    purchaseIncrement: { value: "1/8", unit: "yd" },
  });

  it("consumes 7 1/2 inches before buffer and 8 1/4 after", () => {
    expect(yardage.beforeContingencyIn.toString()).toBe("15/2");
    expect(yardage.afterContingencyIn.toString()).toBe("33/4");
  });

  it("rounds upward to 1/4 yard, not 1/8 yard", () => {
    expect(yardage.purchase.value.toString()).toBe("1/4");
    expect(yardage.purchase.unit).toBe("yd");
    expect(yardage.purchase.value.toString()).not.toBe("1/8");
    expect(yardage.purchaseLengthIn.toString()).toBe("9/1");
    expect(yardage.purchaseLengthM.toString()).toBe("1143/5000");
  });
});

describe("S02 mixed subcut lengths", () => {
  const plan = planMixedSubcuts({
    stripWidthIn: "5/2",
    pieces: [
      { cutLengthIn: "9/2", count: 10 },
      { cutLengthIn: "7/2", count: 7 },
      { cutLengthIn: "3/1", count: 5 },
    ],
    usableWofIn: "40/1",
  });

  it("never over-allocates a strip and reports residuals", () => {
    const wof = Rational.parse("40/1");
    for (const strip of plan.strips) {
      const used = strip.subcuts.reduce((sum, cut) => sum.add(cut), Rational.of(0n));
      expect(used.compare(wof)).toBeLessThanOrEqual(0);
      expect(used.add(strip.residualIn).equals(wof)).toBe(true);
    }
    expect(plan.totalPieces).toBe(22);
  });

  it("labels the strategy and claims no optimal nesting", () => {
    expect(plan.strategy).toBe("first-fit-decreasing");
    expect(plan.optimalNestingClaimed).toBe(false);
  });
});

describe("P01 25 HSTs, two blades, explicit layer policies", () => {
  const base = {
    dieId: "diesystem1:55710",
    fabricId: "fabric-a",
    groupKey: "hst-a",
    requiredPieces: 25,
    bladeInstances: 2,
  };

  it("plans three passes with an explicitly selected six-layer policy", () => {
    const group = planPassGroup({ ...base, layerPolicy: { selectedLayers: 6 } });
    expect(group.piecesPerPass).toBe(12);
    expect(group.passes).toBe(3);
  });

  it("plans five passes when the selected policy drops to three layers", () => {
    const group = planPassGroup({ ...base, layerPolicy: { selectedLayers: 3 } });
    expect(group.piecesPerPass).toBe(6);
    expect(group.passes).toBe(5);
  });
});

describe("P02 two fabrics sum as a labelled conservative baseline", () => {
  it("computes passes per group without pooling capacity", () => {
    const plan = planPasses([
      {
        dieId: "diesystem1:55710",
        fabricId: "fabric-a",
        groupKey: "hst-a",
        requiredPieces: 25,
        bladeInstances: 2,
        layerPolicy: { selectedLayers: 6 },
      },
      {
        dieId: "diesystem1:55710",
        fabricId: "fabric-b",
        groupKey: "hst-b",
        requiredPieces: 25,
        bladeInstances: 2,
        layerPolicy: { selectedLayers: 6 },
      },
    ]);
    expect(plan.groups.map((group) => group.passes)).toEqual([3, 3]);
    expect(plan.totalPasses).toBe(6);
    expect(plan.baseline).toBe("conservative-unbatched");
    expect(plan.optimalNestingClaimed).toBe(false);
  });
});

describe("P03 maximum versus tested layers", () => {
  it("uses the selected policy, never the manufacturer maximum as an implicit default", () => {
    const group = planPassGroup({
      dieId: "diesystem1:55710",
      fabricId: "fabric-a",
      groupKey: "hst-a",
      requiredPieces: 25,
      bladeInstances: 2,
      layerPolicy: { selectedLayers: 2, manufacturerMaxLayers: 6 },
    });
    expect(group.piecesPerPass).toBe(4);
  });

  it("flags a selected policy above the tested maximum", () => {
    const group = planPassGroup({
      dieId: "diesystem1:55710",
      fabricId: "fabric-a",
      groupKey: "hst-a",
      requiredPieces: 25,
      bladeInstances: 2,
      layerPolicy: { selectedLayers: 6, testedMaxLayers: 3, manufacturerMaxLayers: 6 },
    });
    expect(group.warnings.some((warning) => warning.includes("exceeds the tested maximum"))).toBe(
      true,
    );
  });

  it("flags a selected policy above the manufacturer recommended maximum", () => {
    const group = planPassGroup({
      dieId: "diesystem1:55710",
      fabricId: "fabric-a",
      groupKey: "hst-a",
      requiredPieces: 25,
      bladeInstances: 2,
      layerPolicy: { selectedLayers: 8, manufacturerMaxLayers: 6 },
    });
    expect(
      group.warnings.some((warning) => warning.includes("manufacturer recommended maximum")),
    ).toBe(true);
  });
});

describe("I01 S01 canonical instruction plan", () => {
  const plan = buildStripInstructionPlan({
    requirementIds: ["s01-rectangle"],
    fabricId: "fabric-a",
    finishedWidthIn: "2/1",
    finishedHeightIn: "4/1",
    allowanceIn: "1/4",
    usableWofIn: "40/1",
    requiredPieces: 18,
    contingencyPercent: 10,
    purchaseIncrement: { value: "1/8", unit: "yd" },
  });

  it("matches the documented instruction-plan sketch exactly", () => {
    expect(plan.schema).toBe("qmn.instruction-plan/v1");
    expect(plan.method).toBe("strip-plus-rotary-subcut");
    expect(plan.finishedPiece).toEqual({ widthIn: "2/1", heightIn: "4/1" });
    expect(plan.cutPiece).toEqual({
      widthIn: "5/2",
      heightIn: "9/2",
      measurementKind: "rotary-cut-outline",
    });
    expect(plan.stripWidthIn).toBe("5/2");
    expect(plan.stripCount).toBe(3);
    expect(plan.subcutLengthIn).toBe("9/2");
    expect(plan.actualSubcutsPerStrip).toEqual([8, 8, 2]);
    expect(plan.requiredPieces).toBe(18);
    expect(plan.capacityPieces).toBe(24);
    expect(plan.unusedCapacityPieces).toBe(6);
    expect(plan.yardage).toEqual({
      beforeContingencyIn: "15/2",
      contingencyPercent: 10,
      afterContingencyIn: "33/4",
      purchase: { value: "1/4", unit: "yd" },
      purchaseLengthIn: "9/1",
      purchaseLengthM: "1143/5000",
    });
  });
});
