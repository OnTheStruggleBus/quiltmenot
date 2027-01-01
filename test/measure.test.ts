import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hstMeasurements, interpretCutSize, qstMeasurements } from "../src/dies/measure.js";
import type { DieRecord } from "../src/dies/record.js";

const die = JSON.parse(
  readFileSync(new URL("../fixtures/dies/diesystem1-55710.json", import.meta.url), "utf8"),
) as DieRecord;

describe("G05 HST measurement semantics", () => {
  const measurements = hstMeasurements("4/1", "1/4");

  it("keeps five quantities distinct and non-interchangeable", () => {
    expect(measurements.finishedUnit.kind).toBe("finished-unit");
    expect(measurements.finishedUnit.width.toString()).toBe("4/1");

    expect(measurements.unfinishedUnit.kind).toBe("unfinished-unit");
    expect(measurements.unfinishedUnit.width.toString()).toBe("9/2");

    expect(measurements.traditionalSourceSquare.kind).toBe("traditional-source-square");
    expect(measurements.traditionalSourceSquare.width.toString()).toBe("39/8");

    expect(measurements.analyticPreFeature.kind).toBe("analytic-pre-feature");
    expect(measurements.analyticPreFeature.width.toNumber()).toBeCloseTo(4.853553, 5);

    const roughCut = (die as unknown as { roughCutStrategies: { widthIn: string }[] })
      .roughCutStrategies[0];
    expect(roughCut.widthIn).toBe("21/4");
  });

  it("never equals another quantity's value across kinds", () => {
    const widths = [
      measurements.finishedUnit.width.toNumber(),
      measurements.unfinishedUnit.width.toNumber(),
      measurements.traditionalSourceSquare.width.toNumber(),
      measurements.analyticPreFeature.width.toNumber(),
      5.25,
    ];
    for (let i = 0; i < widths.length; i += 1) {
      for (let j = i + 1; j < widths.length; j += 1) {
        expect(Math.abs(widths[i] - widths[j])).toBeGreaterThan(0.001);
      }
    }
  });
});

describe("G06 QST measurement semantics", () => {
  const measurements = qstMeasurements("4/1", "1/4");

  it("keeps traditional source, analytic geometry, and unfinished unit separate", () => {
    expect(measurements.traditionalSourceSquare.width.toString()).toBe("21/4");
    expect(measurements.unfinishedUnit.width.toString()).toBe("9/2");
    expect(measurements.analyticPreFeature.width.toNumber()).toBeCloseTo(5.207107, 5);
    expect(measurements.analyticPreFeature.height.toNumber()).toBeCloseTo(2.603553, 5);
  });
});

describe("D02 ambiguous imported cut size", () => {
  it("rejects a bare cut size while preserving nominal metadata", () => {
    const result = interpretCutSize({ cutSizeIn: "9/2" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.preservedMetadata.cutSizeIn).toBe("9/2");
      expect(result.reason).toContain("measurement kind and source");
    }
  });

  it("accepts a cut size with a declared kind and source, keeping its kind", () => {
    const result = interpretCutSize({
      cutSizeIn: "9/2",
      kind: "measured-physical-outline",
      source: "https://example.org/measurements/55710",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.measurement.kind).toBe("measured-physical-outline");
      expect(result.measurement.width.toString()).toBe("9/2");
    }
  });

  it("rejects non-positive cut sizes", () => {
    expect(interpretCutSize({ cutSizeIn: "0/1", kind: "rough-cut", source: "x" }).ok).toBe(false);
  });
});
