import { Rational } from "../geometry/rational.js";
import type { ShapeDef } from "./recipe.js";

export interface EdgeLength {
  magnitude: Rational;
  radical: 1 | 2;
}

export interface NamedEdge {
  id: string;
  length: EdgeLength;
}

export interface FinishedDims {
  width: Rational;
  height: Rational;
}

function parameter(shape: ShapeDef, name: string): Rational {
  const raw = shape.parameters[name];
  if (raw === undefined) {
    throw new Error(`shape is missing parameter "${name}"`);
  }
  return Rational.parsePositive(raw);
}

export function shapeFinishedSize(shape: ShapeDef): FinishedDims {
  switch (shape.family) {
    case "square":
    case "hst":
    case "qst": {
      const side = parameter(shape, "finishedSquareIn");
      return { width: side, height: side };
    }
    case "rectangle":
      return {
        width: parameter(shape, "finishedWidthIn"),
        height: parameter(shape, "finishedHeightIn"),
      };
    case "custom-outline":
      throw new Error("custom-outline finished size is not derivable in the spike");
  }
}

export function shapeEdges(shape: ShapeDef): NamedEdge[] {
  switch (shape.family) {
    case "square": {
      const side = parameter(shape, "finishedSquareIn");
      return ["top", "right", "bottom", "left"].map((id) => ({
        id,
        length: { magnitude: side, radical: 1 as const },
      }));
    }
    case "hst": {
      const side = parameter(shape, "finishedSquareIn");
      return [
        { id: "leg-bottom", length: { magnitude: side, radical: 1 } },
        { id: "leg-left", length: { magnitude: side, radical: 1 } },
        { id: "hypotenuse", length: { magnitude: side, radical: 2 } },
      ];
    }
    case "qst": {
      const side = parameter(shape, "finishedSquareIn");
      const half = side.mul(Rational.parse("1/2"));
      return [
        { id: "base", length: { magnitude: side, radical: 1 } },
        { id: "side-left", length: { magnitude: half, radical: 2 } },
        { id: "side-right", length: { magnitude: half, radical: 2 } },
      ];
    }
    case "rectangle": {
      const width = parameter(shape, "finishedWidthIn");
      const height = parameter(shape, "finishedHeightIn");
      return [
        { id: "top", length: { magnitude: width, radical: 1 } },
        { id: "bottom", length: { magnitude: width, radical: 1 } },
        { id: "left", length: { magnitude: height, radical: 1 } },
        { id: "right", length: { magnitude: height, radical: 1 } },
      ];
    }
    case "custom-outline":
      return [];
  }
}

export function rectEdges(dims: FinishedDims): NamedEdge[] {
  return [
    { id: "top", length: { magnitude: dims.width, radical: 1 } },
    { id: "bottom", length: { magnitude: dims.width, radical: 1 } },
    { id: "left", length: { magnitude: dims.height, radical: 1 } },
    { id: "right", length: { magnitude: dims.height, radical: 1 } },
  ];
}

export function edgeLengthEquals(a: EdgeLength, b: EdgeLength): boolean {
  return a.radical === b.radical && a.magnitude.equals(b.magnitude);
}
