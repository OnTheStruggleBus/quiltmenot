import { describe, expect, it } from "vitest";
import { deriveBlock, validateBlock } from "../src/construction/derive.js";
import type { Definitions, JoinDef } from "../src/construction/recipe.js";

const hst4 = { family: "hst" as const, parameters: { finishedSquareIn: "4/1" } };

function hstJoin(children: JoinDef["children"], edge = "hypotenuse"): JoinDef {
  return {
    kind: "join",
    join: {
      allowanceIn: "1/4",
      left: { child: 0, edge },
      right: { child: 1, edge },
      alignment: "reverse-endpoints",
    },
    children,
  };
}

const pinwheel: Definitions = {
  shapes: { hst4 },
  units: {
    hstAB: hstJoin([
      { shape: "hst4", fabric: "A", transform: "r0" },
      { shape: "hst4", fabric: "B", transform: "r0" },
    ]),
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

describe("C01 8-inch Pinwheel derivation", () => {
  it("derives four HST units and eight triangles", () => {
    const block = deriveBlock(pinwheel, "pinwheel8");
    expect(block.pieces).toHaveLength(8);
    expect(block.pieces.filter((piece) => piece.fabric === "A")).toHaveLength(4);
    expect(block.pieces.filter((piece) => piece.fabric === "B")).toHaveLength(4);
    expect(block.pieces.every((piece) => piece.family === "hst")).toBe(true);
    expect(block.finishedSizeIn.toString()).toBe("8/1");
  });

  it("names unit assembly before the 2 x 2 block join", () => {
    const block = deriveBlock(pinwheel, "pinwheel8");
    const unitSteps = block.steps.filter((step) => step.stage === "unit");
    expect(unitSteps).toHaveLength(4);
    expect(unitSteps.every((step) => step.stage === "unit" && step.left.edge === "hypotenuse")).toBe(
      true,
    );
    const last = block.steps[block.steps.length - 1];
    expect(last).toMatchObject({ stage: "block", blockId: "pinwheel8", rows: 2, columns: 2 });
    const firstBlockIndex = block.steps.findIndex((step) => step.stage === "block");
    expect(block.steps.slice(0, firstBlockIndex).every((step) => step.stage === "unit")).toBe(true);
  });

  it("accumulates grid transforms onto derived pieces", () => {
    const block = deriveBlock(pinwheel, "pinwheel8");
    const rotated = block.pieces.find((piece) => piece.id.startsWith("pinwheel8[0][1]"));
    expect(rotated?.transform).toBe("r90");
  });
});

describe("C02 invalid construction is rejected", () => {
  it("rejects an unresolved seam role", () => {
    const defs: Definitions = {
      shapes: { hst4 },
      units: {
        bad: hstJoin(
          [
            { shape: "hst4", fabric: "A", transform: "r0" },
            { shape: "hst4", fabric: "B", transform: "r0" },
          ],
          "diagonal",
        ),
      },
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "bad", transform: "r0" }]] },
      },
    };
    const errors = validateBlock(defs, "b");
    expect(errors.some((error) => error.code === "unresolved-seam")).toBe(true);
    expect(() => deriveBlock(defs, "b")).toThrow(/unresolved-seam/);
  });

  it("rejects incompatible join anchors", () => {
    const defs: Definitions = {
      shapes: { hst4 },
      units: {
        bad: {
          kind: "join",
          join: {
            allowanceIn: "1/4",
            left: { child: 0, edge: "hypotenuse" },
            right: { child: 1, edge: "leg-bottom" },
            alignment: "reverse-endpoints",
          },
          children: [
            { shape: "hst4", fabric: "A", transform: "r0" },
            { shape: "hst4", fabric: "B", transform: "r0" },
          ],
        },
      },
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "bad", transform: "r0" }]] },
      },
    };
    expect(validateBlock(defs, "b").some((error) => error.code === "incompatible-anchors")).toBe(
      true,
    );
  });

  it("rejects a grid whose cells leave a gap", () => {
    const defs: Definitions = {
      ...pinwheel,
      blocks: {
        gap: { ...pinwheel.blocks.pinwheel8, finishedSizeIn: "9/1" },
      },
    };
    expect(validateBlock(defs, "gap").some((error) => error.code === "gap-or-overlap")).toBe(true);
  });

  it("rejects a grid with non-uniform cell sizes", () => {
    const defs: Definitions = {
      shapes: { hst4, hst5: { family: "hst", parameters: { finishedSquareIn: "5/1" } } },
      units: {
        small: hstJoin([
          { shape: "hst4", fabric: "A", transform: "r0" },
          { shape: "hst4", fabric: "B", transform: "r0" },
        ]),
        large: hstJoin([
          { shape: "hst5", fabric: "A", transform: "r0" },
          { shape: "hst5", fabric: "B", transform: "r0" },
        ]),
      },
      blocks: {
        mixed: {
          kind: "grid",
          finishedSizeIn: "9/1",
          cells: [
            [
              { unit: "small", transform: "r0" },
              { unit: "large", transform: "r0" },
            ],
          ],
        },
      },
    };
    expect(validateBlock(defs, "mixed").some((error) => error.code === "gap-or-overlap")).toBe(
      true,
    );
  });

  it("rejects a cyclic unit definition", () => {
    const defs: Definitions = {
      shapes: { hst4 },
      units: {
        a: hstJoin([
          { shape: "hst4", fabric: "A", transform: "r0" },
          { unit: "b", transform: "r0" },
        ]),
        b: hstJoin([
          { shape: "hst4", fabric: "B", transform: "r0" },
          { unit: "a", transform: "r0" },
        ]),
      },
      blocks: {
        c: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "a", transform: "r0" }]] },
      },
    };
    expect(validateBlock(defs, "c").some((error) => error.code === "cyclic-unit")).toBe(true);
  });

  it("rejects children with mismatched finished dimensions", () => {
    const defs: Definitions = {
      shapes: {
        sq4: { family: "square", parameters: { finishedSquareIn: "4/1" } },
        rect46: {
          family: "rectangle",
          parameters: { finishedWidthIn: "4/1", finishedHeightIn: "6/1" },
        },
      },
      units: {
        bad: hstJoin(
          [
            { shape: "sq4", fabric: "A", transform: "r0" },
            { shape: "rect46", fabric: "B", transform: "r0" },
          ],
          "top",
        ),
      },
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "bad", transform: "r0" }]] },
      },
    };
    expect(validateBlock(defs, "b").some((error) => error.code === "dimension-mismatch")).toBe(
      true,
    );
  });

  it("rejects an unsupported join alignment", () => {
    const bad = hstJoin([
      { shape: "hst4", fabric: "A", transform: "r0" },
      { shape: "hst4", fabric: "B", transform: "r0" },
    ]);
    bad.join.alignment = "parallel-endpoints" as unknown as "reverse-endpoints";
    const defs: Definitions = {
      shapes: { hst4 },
      units: { bad },
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "bad", transform: "r0" }]] },
      },
    };
    expect(validateBlock(defs, "b").some((error) => error.code === "unsupported-alignment")).toBe(
      true,
    );
  });

  it("rejects unknown shape and unit references", () => {
    const defs: Definitions = {
      shapes: { hst4 },
      units: pinwheel.units,
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "missing", transform: "r0" }]] },
      },
    };
    expect(validateBlock(defs, "b").some((error) => error.code === "unknown-reference")).toBe(true);
  });

  it("reports a malformed shape as a structured diagnostic instead of throwing", () => {
    const defs: Definitions = {
      shapes: { broken: { family: "hst", parameters: {} } },
      units: {
        bad: hstJoin([
          { shape: "broken", fabric: "A", transform: "r0" },
          { shape: "broken", fabric: "B", transform: "r0" },
        ]),
      },
      blocks: {
        b: { kind: "grid", finishedSizeIn: "8/1", cells: [[{ unit: "bad", transform: "r0" }]] },
      },
    };
    const errors = validateBlock(defs, "b");
    expect(errors.some((error) => error.code === "invalid-shape")).toBe(true);
    expect(() => deriveBlock(defs, "b")).toThrow(/invalid-shape/);
  });
});
