import { Sqrt2 } from "./algebraic.js";
import { Rational } from "./rational.js";

export interface RationalPoint {
  x: Rational;
  y: Rational;
}

export interface AlgPoint {
  x: Sqrt2;
  y: Sqrt2;
}

export interface AlgLine {
  a: Sqrt2;
  b: Sqrt2;
  c: Sqrt2;
}

export interface OffsetTemplate {
  vertices: AlgPoint[];
  edges: AlgLine[];
}

export function signedArea(vertices: RationalPoint[]): Rational {
  let total = Rational.of(0n);
  for (let i = 0; i < vertices.length; i += 1) {
    const current = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    total = total.add(current.x.mul(next.y)).sub(next.x.mul(current.y));
  }
  return total.div(Rational.of(2n));
}

function edgeLength(dx: Rational, dy: Rational): Sqrt2 {
  const absX = dx.isNegative ? dx.negate() : dx;
  const absY = dy.isNegative ? dy.negate() : dy;
  if (absY.isZero) {
    return Sqrt2.fromRational(absX);
  }
  if (absX.isZero) {
    return Sqrt2.fromRational(absY);
  }
  if (absX.equals(absY)) {
    return Sqrt2.of(Rational.of(0n), absX);
  }
  throw new RangeError(
    "unsupported edge direction for analytic offset; only axis-aligned and 45-degree edges are exact",
  );
}

function intersect(first: AlgLine, second: AlgLine): AlgPoint {
  const determinant = first.a.mul(second.b).sub(second.a.mul(first.b));
  if (determinant.isZero) {
    throw new RangeError("adjacent offset edges are parallel; the polygon is degenerate");
  }
  return {
    x: first.c.mul(second.b).sub(second.c.mul(first.b)).div(determinant),
    y: first.a.mul(second.c).sub(second.a.mul(first.c)).div(determinant),
  };
}

export function offsetConvex(vertices: RationalPoint[], offset: Rational): OffsetTemplate {
  if (vertices.length < 3) {
    throw new RangeError("a polygon needs at least three vertices");
  }
  if (signedArea(vertices).compare(Rational.of(0n)) <= 0) {
    throw new RangeError("vertices must be ordered counterclockwise");
  }
  const shift = Sqrt2.fromRational(offset);
  const edges: AlgLine[] = vertices.map((vertex, index) => {
    const next = vertices[(index + 1) % vertices.length];
    const dx = next.x.sub(vertex.x);
    const dy = next.y.sub(vertex.y);
    const length = edgeLength(dx, dy);
    const a = Sqrt2.fromRational(dy).div(length);
    const b = Sqrt2.fromRational(dx.negate()).div(length);
    const c = a.mul(Sqrt2.fromRational(vertex.x)).add(b.mul(Sqrt2.fromRational(vertex.y))).add(shift);
    return { a, b, c };
  });
  const cutVertices = edges.map((line, index) =>
    intersect(line, edges[(index + 1) % edges.length]),
  );
  return { vertices: cutVertices, edges };
}

export function hstFinishedVertices(finishedSquareIn: string): RationalPoint[] {
  const side = Rational.parsePositive(finishedSquareIn);
  const zero = Rational.of(0n);
  return [
    { x: zero, y: zero },
    { x: side, y: zero },
    { x: zero, y: side },
  ];
}

export function qstFinishedVertices(finishedSquareIn: string): RationalPoint[] {
  const side = Rational.parsePositive(finishedSquareIn);
  const half = side.div(Rational.of(2n));
  const zero = Rational.of(0n);
  return [
    { x: zero, y: zero },
    { x: side, y: zero },
    { x: half, y: half },
  ];
}
