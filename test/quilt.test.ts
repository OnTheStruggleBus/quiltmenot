import { describe, expect, it } from "vitest";
import { aggregateStraightSet } from "../src/construction/quilt.js";
import type { Definitions } from "../src/construction/recipe.js";
import type { StraightSetLayout } from "../src/construction/quilt.js";

const defs: Definitions = {
  shapes: { hst4: { family: "hst", parameters: { finishedSquareIn: "4/1" } } },
  units: {
    hstAB: {
      kind: "join",
      join: {
        allowanceIn: "1/4",
        left: { child: 0, edge: "hypotenuse" },
        right: { child: 1, edge: "hypotenuse" },
        alignment: "reverse-endpoints",
      },
      children: [
        { shape: "hst4", fabric: "A", transform: "r0" },
        { shape: "hst4", fabric: "B", transform: "r0" },
      ],
    },
  },
  blocks: {
    pinwheel8: {
      kind: "grid",
      finishedSizeIn: "8/1",
      cells: [
        [
          { unit: "hstAB", transform: "r0" },
          { unit: "hstAB", transform: "r90" },
        ],
        [
          { unit: "hstAB", transform: "r270" },
          { unit: "hstAB", transform: "r180" },
        ],
      ],
    },
  },
};

const layout2x2: StraightSetLayout = {
  kind: "straight-set",
  rows: [
    [
      { block: "pinwheel8", transform: "r0" },
      { block: "pinwheel8", transform: "r0" },
    ],
    [
      { block: "pinwheel8", transform: "r0" },
      { block: "pinwheel8", transform: "r0" },
    ],
  ],
};

describe("E03 whole-quilt aggregation and colorways", () => {
  it("aggregates repeated blocks without manual multiplication", () => {
    const quilt = aggregateStraightSet(defs, layout2x2);
    expect(quilt.blockInstances).toBe(4);
    expect(quilt.totalPieces).toBe(32);
    expect(quilt.totalsByFabric).toEqual({ A: 16, B: 16 });
    const requirement = quilt.requirements.find((entry) => entry.fabric === "A");
    expect(requirement).toMatchObject({
      block: "pinwheel8",
      shape: "hst4",
      family: "hst",
      piecesPerInstance: 4,
      instances: 4,
      count: 16,
    });
  });

  it("keeps per-block drill-downs summing to the whole", () => {
    const quilt = aggregateStraightSet(defs, layout2x2);
    const drillDownTotal = quilt.requirements.reduce(
      (total, requirement) => total + requirement.piecesPerInstance * requirement.instances,
      0,
    );
    expect(drillDownTotal).toBe(quilt.totalPieces);
    const fabricTotal = Object.values(quilt.totalsByFabric).reduce((a, b) => a + b, 0);
    expect(fabricTotal).toBe(quilt.totalPieces);
  });

  it("applies colorway remaps per instance and totals the result", () => {
    const colorwayLayout: StraightSetLayout = {
      kind: "straight-set",
      rows: [
        [
          { block: "pinwheel8", transform: "r0", colorway: { A: "C" } },
          { block: "pinwheel8", transform: "r0" },
        ],
      ],
    };
    const quilt = aggregateStraightSet(defs, colorwayLayout);
    expect(quilt.totalsByFabric).toEqual({ A: 4, B: 8, C: 4 });
    expect(quilt.totalPieces).toBe(16);
  });

  it("rejects a colorway referencing a fabric the block does not use", () => {
    const bad: StraightSetLayout = {
      kind: "straight-set",
      rows: [[{ block: "pinwheel8", transform: "r0", colorway: { Z: "Q" } }]],
    };
    expect(() => aggregateStraightSet(defs, bad)).toThrow(/colorway references fabric/);
  });
});

describe("E02 exact layout dimensions", () => {
  it("computes exact quilt dimensions with no display drift", () => {
    const quilt = aggregateStraightSet(defs, layout2x2);
    expect(quilt.finishedSizeIn.width.toString()).toBe("16/1");
    expect(quilt.finishedSizeIn.height.toString()).toBe("16/1");
  });

  it("keeps a repeated block exactly 8 inches through aggregation", () => {
    const wide: StraightSetLayout = {
      kind: "straight-set",
      rows: [
        [
          { block: "pinwheel8", transform: "r0" },
          { block: "pinwheel8", transform: "r90" },
          { block: "pinwheel8", transform: "r180" },
        ],
      ],
    };
    const quilt = aggregateStraightSet(defs, wide);
    expect(quilt.finishedSizeIn.width.toString()).toBe("24/1");
    expect(quilt.finishedSizeIn.height.toString()).toBe("8/1");
  });
});

describe("layout failures", () => {
  it("rejects ragged rows", () => {
    const ragged: StraightSetLayout = {
      kind: "straight-set",
      rows: [
        [{ block: "pinwheel8", transform: "r0" }],
        [
          { block: "pinwheel8", transform: "r0" },
          { block: "pinwheel8", transform: "r0" },
        ],
      ],
    };
    expect(() => aggregateStraightSet(defs, ragged)).toThrow(/equal length/);
  });

  it("rejects unknown block references", () => {
    const bad: StraightSetLayout = {
      kind: "straight-set",
      rows: [[{ block: "missing", transform: "r0" }]],
    };
    expect(() => aggregateStraightSet(defs, bad)).toThrow(/unknown block/);
  });
});
