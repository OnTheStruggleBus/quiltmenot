import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { candidateKey, matchExact, requirementKey } from "../src/dies/match.js";
import { validateDieRecord } from "../src/dies/validate.js";
import type { DieRecord } from "../src/dies/record.js";

const die = JSON.parse(
  readFileSync(new URL("../fixtures/dies/diesystem1-55710.json", import.meta.url), "utf8"),
) as DieRecord;

const requirement4in = {
  family: "hst" as const,
  canonicalParameters: { finishedSquareIn: "4/1" },
  seamAllowanceIn: "1/4",
  requiredHandedness: "achiral" as const,
};

describe("M01 generic requirement matches die candidate exactly", () => {
  it("matches a generic 4-inch HST requirement to SKU 55710", () => {
    const result = matchExact(requirement4in, [die]);
    expect(result).not.toBeNull();
    expect(result!.method).toBe("die");
    expect(result!.match).toBe("exact-parametric");
    expect(result!.dieId).toBe("diesystem1:55710");
    expect(result!.candidateKey).toBe(candidateKey(die));
    expect(result!.geometryVerification).toBe("derived-unverified");
    expect(result!.metadataStatus).toBe("manufacturer-metadata");
  });

  it("treats equivalent rational spellings as the same requirement", () => {
    const spelled = matchExact(
      { ...requirement4in, canonicalParameters: { finishedSquareIn: "8/2" } },
      [die],
    );
    expect(spelled).not.toBeNull();
    expect(spelled!.candidateKey).toBe(matchExact(requirement4in, [die])!.candidateKey);
  });
});

describe("M02 near miss never matches", () => {
  it("rejects a 4 1/16-inch HST requirement against the 4-inch die", () => {
    const nearMiss = {
      ...requirement4in,
      canonicalParameters: { finishedSquareIn: "65/16" },
    };
    expect(matchExact(nearMiss, [die])).toBeNull();
  });

  it("rejects a different seam-allowance profile", () => {
    const metricAllowance = { ...requirement4in, seamAllowanceIn: "127/20" };
    expect(matchExact(metricAllowance, [die])).toBeNull();
  });
});

describe("M05 requirement/candidate separation", () => {
  it("requirements carry no feature recipe version", () => {
    expect(requirementKey(requirement4in)).not.toContain("dogears");
    expect("featureRecipeVersion" in requirement4in).toBe(false);
  });

  it("changing the feature recipe changes the candidate key, not the requirement key", () => {
    const revised: DieRecord = {
      ...die,
      shape: { ...die.shape, featureRecipeVersion: "dogears-qube-hst-v2-tested" },
    };
    expect(requirementKey(requirement4in)).toBe(
      requirementKey({
        family: revised.shape.family,
        canonicalParameters: revised.shape.parameters,
        seamAllowanceIn: revised.shape.seamAllowanceIn,
        requiredHandedness: revised.shape.handedness,
      }),
    );
    expect(candidateKey(revised)).not.toBe(candidateKey(die));
    expect(matchExact(requirement4in, [revised])!.featureRecipeVersion).toBe(
      "dogears-qube-hst-v2-tested",
    );
  });
});

describe("die record validation", () => {
  it("accepts the manufacturer-sourced SKU 55710 fixture", () => {
    expect(validateDieRecord(die)).toEqual([]);
  });

  it("fails closed on a record without provenance", () => {
    const { provenance: _omitted, ...rest } = die;
    const errors = validateDieRecord(rest);
    expect(errors.some((error) => error.includes("provenance"))).toBe(true);
  });

  it("rejects non-positive physical dimensions", () => {
    const bad = {
      ...die,
      board: { ...die.board, widthIn: "0/1" },
    };
    const errors = validateDieRecord(bad);
    expect(errors.some((error) => error.includes("board.widthIn"))).toBe(true);
  });

  it("rejects an unknown feed policy instead of silently disabling it", () => {
    const bad = { ...die, feed: { policy: "lenghtwise" } };
    const errors = validateDieRecord(bad);
    expect(errors.some((error) => error.includes("feed.policy"))).toBe(true);
  });

  it("rejects a family whose required parameter is missing", () => {
    const bad = {
      ...die,
      shape: { ...die.shape, parameters: { finishedSizeIn: "4/1" } },
    };
    const errors = validateDieRecord(bad);
    expect(errors.some((error) => error.includes("finishedSquareIn"))).toBe(true);
  });

  it("rejects duplicate compatible cutters", () => {
    const bad = {
      ...die,
      board: { ...die.board, compatibleCutters: ["diesystem1", "diesystem1"] },
    };
    const errors = validateDieRecord(bad);
    expect(errors.some((error) => error.includes("duplicates"))).toBe(true);
  });
});
