import { describe, expect, it } from "vitest";
import { Rational } from "../src/geometry/rational.js";
import { Sqrt2 } from "../src/geometry/algebraic.js";
import {
  hstFinishedVertices,
  offsetConvex,
  qstFinishedVertices,
  signedArea,
} from "../src/geometry/offset.js";

const quarter = Rational.parse("1/4");

function alg(rational: string, root = "0/1"): Sqrt2 {
  return Sqrt2.of(Rational.parse(rational), Rational.parse(root));
}

describe("G02 4-inch HST offset", () => {
  const template = offsetConvex(hstFinishedVertices("4/1"), quarter);

  it("offsets the diagonal seam to x + y = 4 + sqrt2/4", () => {
    const diagonal = template.edges[1];
    const unit = diagonal.c.div(diagonal.a);
    expect(diagonal.a.equals(diagonal.b)).toBe(true);
    expect(unit.equals(alg("4/1", "1/4"))).toBe(true);
  });

  it("places the nominal cut leg at 4 + 1/2 + sqrt2/4 before dog-ear features", () => {
    const leg = template.vertices[0].x.sub(template.vertices[2].x);
    expect(leg.equals(alg("9/2", "1/4"))).toBe(true);
    expect(leg.toNumber()).toBeCloseTo(4.853553, 5);
  });

  it("keeps the right-angle vertex on both offset axes", () => {
    const corner = template.vertices[2];
    expect(corner.x.equals(alg("-1/4"))).toBe(true);
    expect(corner.y.equals(alg("-1/4"))).toBe(true);
    expect(template.vertices[1].x.equals(alg("-1/4"))).toBe(true);
  });
});

describe("G03 HST scale invariance", () => {
  it("quadruples finished area when finished coordinates double", () => {
    const small = signedArea(hstFinishedVertices("4/1"));
    const large = signedArea(hstFinishedVertices("8/1"));
    expect(small.toString()).toBe("8/1");
    expect(large.toString()).toBe("32/1");
  });

  it("keeps the nominal leg extension constant under scaling", () => {
    const extension = (finished: string): Sqrt2 => {
      const template = offsetConvex(hstFinishedVertices(finished), quarter);
      const leg = template.vertices[0].x.sub(template.vertices[2].x);
      return leg.sub(Sqrt2.fromRational(Rational.parse(finished)));
    };
    expect(extension("8/1").equals(extension("4/1"))).toBe(true);
    expect(extension("4/1").equals(alg("1/2", "1/4"))).toBe(true);
  });
});

describe("G04 4-inch QST template", () => {
  const template = offsetConvex(qstFinishedVertices("4/1"), quarter);

  it("tiles the intended square with four pieces", () => {
    const piece = signedArea(qstFinishedVertices("4/1"));
    expect(piece.toString()).toBe("4/1");
    expect(piece.mul(Rational.of(4n)).toString()).toBe("16/1");
  });

  it("offsets to a nominal base of 4 + (1 + sqrt2)/2", () => {
    const base = template.vertices[0].x.sub(template.vertices[2].x);
    expect(base.equals(alg("9/2", "1/2"))).toBe(true);
    expect(base.toNumber()).toBeCloseTo(5.207107, 5);
  });

  it("offsets to a nominal height of 2 + (1 + sqrt2)/4", () => {
    const height = template.vertices[1].y.sub(template.vertices[2].y);
    expect(height.equals(alg("9/4", "1/4"))).toBe(true);
    expect(height.toNumber()).toBeCloseTo(2.603553, 5);
  });

  it("keeps every cut edge exactly 1/4 inch from its finished seam line", () => {
    const finished = offsetConvex(qstFinishedVertices("4/1"), Rational.of(0n));
    const shift = Sqrt2.fromRational(quarter);
    template.edges.forEach((edge, index) => {
      expect(edge.a.equals(finished.edges[index].a)).toBe(true);
      expect(edge.b.equals(finished.edges[index].b)).toBe(true);
      expect(edge.c.sub(finished.edges[index].c).equals(shift)).toBe(true);
    });
  });
});

describe("offset boundary failures", () => {
  it("fails closed on an unsupported edge direction", () => {
    const skewed = [
      { x: Rational.of(0n), y: Rational.of(0n) },
      { x: Rational.of(4n), y: Rational.of(0n) },
      { x: Rational.of(0n), y: Rational.of(2n) },
    ];
    expect(() => offsetConvex(skewed, quarter)).toThrow(RangeError);
  });

  it("fails closed on clockwise vertex order", () => {
    const clockwise = [...hstFinishedVertices("4/1")].reverse();
    expect(() => offsetConvex(clockwise, quarter)).toThrow(RangeError);
  });
});
