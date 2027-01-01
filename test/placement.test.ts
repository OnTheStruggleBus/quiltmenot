import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyDirection } from "../src/geometry/d4.js";
import { matchPlacement } from "../src/dies/match.js";
import type { ShapeRequirement } from "../src/dies/match.js";
import type { DieRecord } from "../src/dies/record.js";

const hstDie = JSON.parse(
  readFileSync(new URL("../fixtures/dies/diesystem1-55710.json", import.meta.url), "utf8"),
) as DieRecord;

const hstRequirement: ShapeRequirement = {
  family: "hst",
  canonicalParameters: { finishedSquareIn: "4/1" },
  seamAllowanceIn: "1/4",
  requiredHandedness: "achiral",
};

const inventory = { cutters: ["diesystem1"] };

const syntheticChiralDie: DieRecord = {
  schema: "qmn.die/v1",
  id: "diesystem1:synthetic-chiral",
  manufacturer: "diesystem1",
  itemNumber: "synthetic-chiral",
  board: { widthIn: "6/1", heightIn: "10/1", compatibleCutters: ["diesystem1"] },
  shape: {
    family: "custom-outline",
    recipe: "synthetic-chiral-v1",
    parameters: { finishedSquareIn: "4/1" },
    seamAllowanceIn: "1/4",
    featureRecipeVersion: "synthetic-v1",
    handedness: "left",
  },
  yield: { bladeInstances: 1 },
  grain: { policy: "straight-axes", allowedAxes: [0, 1], mirroredCuttingAllowed: true },
  provenance: {
    metadataStatus: "user-authored",
    geometryVerification: "derived-unverified",
    sources: [{ uri: "urn:quiltmenot:test-fixture", retrievedOn: "2027-01-01", fields: ["all"] }],
  },
};

const chiralRequirement: ShapeRequirement = {
  family: "custom-outline",
  canonicalParameters: { finishedSquareIn: "4/1" },
  seamAllowanceIn: "1/4",
  requiredHandedness: "left",
};

describe("M03 quarter-turn and grain-axis equivalence", () => {
  it("matches an achiral HST rotated by a quarter turn", () => {
    const result = matchPlacement(hstRequirement, { grainAxis: 0 }, inventory, [hstDie]);
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms).toContain("r90");
    expect(result!.faceChange).toBe("none");
  });

  it("transforms the undirected grain axis modulo 180 degrees", () => {
    const result = matchPlacement(hstRequirement, { grainAxis: 0 }, inventory, [hstDie]);
    expect(result!.allowedTransforms).toContain("r180");
  });

  it("transforms the directed print vector separately and rejects wrong placements", () => {
    const result = matchPlacement(
      hstRequirement,
      { grainAxis: 0, printUp: "y+" },
      inventory,
      [hstDie],
    );
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms).not.toContain("r180");
    for (const transform of result!.allowedTransforms) {
      expect(applyDirection(transform, "y+")).toBe("y+");
    }
  });

  it("rejects every placement when no transform satisfies the print vector", () => {
    const restricted: DieRecord = {
      ...hstDie,
      grain: { policy: "straight-axes", allowedAxes: [1] },
    };
    const result = matchPlacement(
      hstRequirement,
      { grainAxis: 1, printUp: "x+" },
      inventory,
      [restricted],
    );
    expect(result).toBeNull();
  });
});

describe("M04 synthetic chiral template, test-only", () => {
  it("matches a mirrored placement only when the template permits it", () => {
    const permitted = matchPlacement(
      chiralRequirement,
      { fabricFace: "down" },
      inventory,
      [syntheticChiralDie],
    );
    expect(permitted).not.toBeNull();
    expect(permitted!.allowedTransforms.every((t) => t.startsWith("m"))).toBe(true);
    expect(permitted!.faceChange).toBe("right-side-down");

    const forbiddenDie: DieRecord = {
      ...syntheticChiralDie,
      grain: { policy: "straight-axes", allowedAxes: [0, 1], mirroredCuttingAllowed: false },
    };
    expect(
      matchPlacement(chiralRequirement, { fabricFace: "down" }, inventory, [forbiddenDie]),
    ).toBeNull();
  });

  it("keeps face-up placements free of a face change", () => {
    const result = matchPlacement(chiralRequirement, { fabricFace: "up" }, inventory, [
      syntheticChiralDie,
    ]);
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms.every((t) => t.startsWith("r"))).toBe(true);
    expect(result!.faceChange).toBe("none");
  });
});

describe("F01 feed-axis policy", () => {
  const longBoardGeometricDie: DieRecord = {
    ...hstDie,
    board: { widthIn: "6/1", heightIn: "12/1", compatibleCutters: ["diesystem1"] },
    feed: { policy: "lengthwise" },
  };
  const stripDie: DieRecord = {
    ...hstDie,
    id: "diesystem1:synthetic-strip",
    itemNumber: "synthetic-strip",
    board: { widthIn: "6/1", heightIn: "24/1", compatibleCutters: ["diesystem1"] },
    feed: { policy: "crosswise" },
  };

  it("rejects a grain placement incompatible with a lengthwise feed policy", () => {
    const result = matchPlacement(longBoardGeometricRequirement(), { grainAxis: 0 }, inventory, [
      longBoardGeometricDie,
    ]);
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms).not.toContain("r0");
    expect(result!.allowedTransforms).toContain("r90");
  });

  it("requires crosswise grain for an open-ended strip feed policy", () => {
    const result = matchPlacement(longBoardGeometricRequirement(), { grainAxis: 0 }, inventory, [
      stripDie,
    ]);
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms).toContain("r0");
    expect(result!.allowedTransforms).not.toContain("r90");
  });

  function longBoardGeometricRequirement(): ShapeRequirement {
    return hstRequirement;
  }
});

describe("cutter compatibility", () => {
  it("rejects a match when no owned cutter accepts the board", () => {
    const result = matchPlacement(hstRequirement, {}, { cutters: ["other-brand"] }, [hstDie]);
    expect(result).toBeNull();
  });

  it("accepts a match when any owned cutter accepts the board", () => {
    const result = matchPlacement(hstRequirement, {}, { cutters: ["other-brand", "diesystem1"] }, [
      hstDie,
    ]);
    expect(result).not.toBeNull();
  });
});

describe("M06 shared shape, different SKU", () => {
  const incompatibleFirst: DieRecord = {
    ...hstDie,
    id: "diesystem1:55031",
    itemNumber: "55031",
    board: { widthIn: "10/1", heightIn: "10/1", compatibleCutters: ["diesystem1-big-only"] },
  };

  it("skips an incompatible candidate and matches a later SKU sharing the requirement", () => {
    const result = matchPlacement(hstRequirement, { grainAxis: 0 }, inventory, [
      incompatibleFirst,
      hstDie,
    ]);
    expect(result).not.toBeNull();
    expect(result!.dieId).toBe("diesystem1:55710");
  });

  it("returns null only when every candidate fails placement or cutter constraints", () => {
    const result = matchPlacement(
      hstRequirement,
      {},
      { cutters: ["other-brand"] },
      [incompatibleFirst, hstDie],
    );
    expect(result).toBeNull();
  });
});

describe("square board feed policy", () => {
  it("does not reject placements on a square board with a feed policy", () => {
    const squareFed: DieRecord = {
      ...hstDie,
      board: { widthIn: "6/1", heightIn: "6/1", compatibleCutters: ["diesystem1"] },
      feed: { policy: "lengthwise" },
    };
    const result = matchPlacement(hstRequirement, { grainAxis: 0 }, inventory, [squareFed]);
    expect(result).not.toBeNull();
    expect(result!.allowedTransforms).toContain("r0");
    expect(result!.allowedTransforms).toContain("r90");
  });
});
