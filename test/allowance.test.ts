import { describe, expect, it } from "vitest";
import { allowancedCut } from "../src/geometry/allowance.js";
import { Rational } from "../src/geometry/rational.js";

const quarterInch = Rational.parsePositive("1/4");

function finishedSquare(inches: string) {
  const side = Rational.parsePositive(inches);
  return { width: side, height: side };
}

describe("G01 constant seam allowance on a finished square", () => {
  it("cuts a 4-inch finished square at 4 1/2 x 4 1/2 with a 1/4-inch allowance", () => {
    const cut = allowancedCut(finishedSquare("4/1"), quarterInch);
    expect(cut.width.toString()).toBe("9/2");
    expect(cut.height.toString()).toBe("9/2");
  });

  it("keeps the allowance constant when the finished size doubles to 8", () => {
    const cut = allowancedCut(finishedSquare("8/1"), quarterInch);
    expect(cut.width.toString()).toBe("17/2");
    expect(cut.height.toString()).toBe("17/2");
    expect(cut.width.equals(Rational.parsePositive("17/2"))).toBe(true);
    expect(cut.width.toString()).not.toBe("9/1");
  });
});
