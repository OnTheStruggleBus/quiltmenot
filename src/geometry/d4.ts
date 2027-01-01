export type Axis = 0 | 1;

export type Direction = "x+" | "x-" | "y+" | "y-";

export type D4Transform = "r0" | "r90" | "r180" | "r270" | "m0" | "m90" | "m180" | "m270";

export const D4_TRANSFORMS: readonly D4Transform[] = [
  "r0",
  "r90",
  "r180",
  "r270",
  "m0",
  "m90",
  "m180",
  "m270",
];

const DIRECTION_MAP: Record<D4Transform, Record<Direction, Direction>> = {
  r0: { "x+": "x+", "x-": "x-", "y+": "y+", "y-": "y-" },
  r90: { "x+": "y+", "x-": "y-", "y+": "x-", "y-": "x+" },
  r180: { "x+": "x-", "x-": "x+", "y+": "y-", "y-": "y+" },
  r270: { "x+": "y-", "x-": "y+", "y+": "x+", "y-": "x-" },
  m0: { "x+": "x-", "x-": "x+", "y+": "y+", "y-": "y-" },
  m90: { "x+": "y-", "x-": "y+", "y+": "x-", "y-": "x+" },
  m180: { "x+": "x+", "x-": "x-", "y+": "y-", "y-": "y+" },
  m270: { "x+": "y+", "x-": "y-", "y+": "x+", "y-": "x-" },
};

export function applyDirection(transform: D4Transform, direction: Direction): Direction {
  return DIRECTION_MAP[transform][direction];
}

export function axisOf(direction: Direction): Axis {
  return direction.startsWith("x") ? 0 : 1;
}

export function applyAxis(transform: D4Transform, axis: Axis): Axis {
  return axisOf(applyDirection(transform, axis === 0 ? "x+" : "y+"));
}

export function isReflection(transform: D4Transform): boolean {
  return transform.startsWith("m");
}

const ALL_DIRECTIONS: readonly Direction[] = ["x+", "x-", "y+", "y-"];

export function composeD4(outer: D4Transform, inner: D4Transform): D4Transform {
  const composed = D4_TRANSFORMS.find((candidate) =>
    ALL_DIRECTIONS.every(
      (direction) =>
        applyDirection(candidate, direction) ===
        applyDirection(outer, applyDirection(inner, direction)),
    ),
  );
  if (composed === undefined) {
    throw new Error("D4 composition left the group, which is impossible");
  }
  return composed;
}
