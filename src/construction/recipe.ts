import type { D4Transform } from "../geometry/d4.js";
import type { DieFamily } from "../dies/record.js";

export interface ShapeDef {
  family: DieFamily;
  parameters: Record<string, string>;
}

export interface PieceRef {
  shape: string;
  fabric: string;
  transform: D4Transform;
}

export interface UnitRef {
  unit: string;
  transform: D4Transform;
}

export type NodeRef = PieceRef | UnitRef;

export interface JoinDef {
  kind: "join";
  join: {
    allowanceIn: string;
    left: { child: 0 | 1; edge: string };
    right: { child: 0 | 1; edge: string };
    alignment: "reverse-endpoints";
  };
  children: [NodeRef, NodeRef];
}

export interface GridDef {
  kind: "grid";
  finishedSizeIn: string;
  cells: UnitRef[][];
}

export interface Definitions {
  shapes: Record<string, ShapeDef>;
  units: Record<string, JoinDef>;
  blocks: Record<string, GridDef>;
}

export function isPieceRef(node: NodeRef): node is PieceRef {
  return "shape" in node;
}
