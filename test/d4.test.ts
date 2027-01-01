import { describe, expect, it } from "vitest";
import {
  D4_TRANSFORMS,
  applyAxis,
  applyDirection,
  axisOf,
  isReflection,
} from "../src/geometry/d4.js";

describe("D4 dihedral transforms", () => {
  it("contains exactly the four rotations and four reflections", () => {
    expect(D4_TRANSFORMS).toHaveLength(8);
    expect(D4_TRANSFORMS.filter(isReflection)).toHaveLength(4);
  });

  it("rotates directions counterclockwise in quarter turns", () => {
    expect(applyDirection("r90", "x+")).toBe("y+");
    expect(applyDirection("r90", "y+")).toBe("x-");
    expect(applyDirection("r180", "y+")).toBe("y-");
    expect(applyDirection("r270", "x+")).toBe("y-");
  });

  it("transforms undirected axes modulo 180 degrees", () => {
    expect(applyAxis("r90", 0)).toBe(1);
    expect(applyAxis("r180", 0)).toBe(0);
    expect(applyAxis("r270", 1)).toBe(0);
    expect(applyAxis("m0", 0)).toBe(0);
    expect(applyAxis("m90", 0)).toBe(1);
  });

  it("classifies directions into axes", () => {
    expect(axisOf("x-")).toBe(0);
    expect(axisOf("y+")).toBe(1);
  });
});
