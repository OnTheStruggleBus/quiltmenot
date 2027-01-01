import { composeD4 } from "../geometry/d4.js";
import type { D4Transform } from "../geometry/d4.js";
import { Rational } from "../geometry/rational.js";
import type { DieFamily } from "../dies/record.js";
import { edgeLengthEquals, rectEdges, shapeEdges, shapeFinishedSize } from "./shapes.js";
import type { FinishedDims, NamedEdge } from "./shapes.js";
import { isPieceRef } from "./recipe.js";
import type { Definitions, GridDef, JoinDef, NodeRef } from "./recipe.js";

export type DiagnosticCode =
  | "unknown-reference"
  | "cyclic-unit"
  | "unresolved-seam"
  | "incompatible-anchors"
  | "unsupported-alignment"
  | "dimension-mismatch"
  | "invalid-shape"
  | "gap-or-overlap";

export interface Diagnostic {
  code: DiagnosticCode;
  path: string;
  message: string;
}

export class ConstructionError extends Error {
  readonly diagnostics: Diagnostic[];

  constructor(diagnostics: Diagnostic[]) {
    super(diagnostics.map((d) => `${d.code} at ${d.path}: ${d.message}`).join("; "));
    this.name = "ConstructionError";
    this.diagnostics = diagnostics;
  }
}

export interface DerivedPiece {
  id: string;
  shape: string;
  family: DieFamily;
  parameters: Record<string, string>;
  fabric: string;
  transform: D4Transform;
}

export interface UnitJoinStep {
  stage: "unit";
  unitId: string;
  left: { pieceId: string; edge: string };
  right: { pieceId: string; edge: string };
  allowanceIn: string;
}

export interface BlockAssemblyStep {
  stage: "block";
  blockId: string;
  rows: number;
  columns: number;
}

export type InstructionStep = UnitJoinStep | BlockAssemblyStep;

export interface DerivedBlock {
  blockId: string;
  finishedSizeIn: Rational;
  pieces: DerivedPiece[];
  steps: InstructionStep[];
}

function nodeDims(
  defs: Definitions,
  node: NodeRef,
  visiting: ReadonlySet<string>,
  errors: Diagnostic[],
  path: string,
): FinishedDims | null {
  if (isPieceRef(node)) {
    const shape = defs.shapes[node.shape];
    if (shape === undefined) {
      errors.push({ code: "unknown-reference", path, message: `unknown shape "${node.shape}"` });
      return null;
    }
    try {
      return shapeFinishedSize(shape);
    } catch (error) {
      errors.push({
        code: "invalid-shape",
        path,
        message: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }
  return unitDims(defs, node.unit, visiting, errors, path);
}

function nodeEdges(
  defs: Definitions,
  node: NodeRef,
  visiting: ReadonlySet<string>,
  errors: Diagnostic[],
  path: string,
): NamedEdge[] | null {
  if (isPieceRef(node)) {
    const shape = defs.shapes[node.shape];
    if (shape === undefined) {
      errors.push({ code: "unknown-reference", path, message: `unknown shape "${node.shape}"` });
      return null;
    }
    try {
      return shapeEdges(shape);
    } catch (error) {
      errors.push({
        code: "invalid-shape",
        path,
        message: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }
  const dims = unitDims(defs, node.unit, visiting, errors, path);
  return dims === null ? null : rectEdges(dims);
}

function unitDims(
  defs: Definitions,
  unitId: string,
  visiting: ReadonlySet<string>,
  errors: Diagnostic[],
  path: string,
): FinishedDims | null {
  const unitPath = `${path}/units/${unitId}`;
  if (visiting.has(unitId)) {
    errors.push({ code: "cyclic-unit", path: unitPath, message: `cyclic unit definition "${unitId}"` });
    return null;
  }
  const def = defs.units[unitId];
  if (def === undefined) {
    errors.push({ code: "unknown-reference", path: unitPath, message: `unknown unit "${unitId}"` });
    return null;
  }
  const next = new Set(visiting);
  next.add(unitId);
  return joinDims(defs, def, next, errors, unitPath);
}

function joinDims(
  defs: Definitions,
  def: JoinDef,
  visiting: ReadonlySet<string>,
  errors: Diagnostic[],
  path: string,
): FinishedDims | null {
  if (def.join.alignment !== "reverse-endpoints") {
    errors.push({
      code: "unsupported-alignment",
      path,
      message: `unsupported join alignment "${String(def.join.alignment)}"; only reverse-endpoints is defined`,
    });
    return null;
  }

  const leftChild = def.children[def.join.left.child];
  const rightChild = def.children[def.join.right.child];
  const leftEdges = nodeEdges(defs, leftChild, visiting, errors, `${path}/children/${def.join.left.child}`);
  const rightEdges = nodeEdges(defs, rightChild, visiting, errors, `${path}/children/${def.join.right.child}`);
  if (leftEdges === null || rightEdges === null) {
    return null;
  }
  const leftEdge = leftEdges.find((candidate) => candidate.id === def.join.left.edge);
  const rightEdge = rightEdges.find((candidate) => candidate.id === def.join.right.edge);
  if (leftEdge === undefined || rightEdge === undefined) {
    errors.push({
      code: "unresolved-seam",
      path,
      message: `join references a seam edge the child does not have`,
    });
    return null;
  }
  if (!edgeLengthEquals(leftEdge.length, rightEdge.length)) {
    errors.push({
      code: "incompatible-anchors",
      path,
      message: `edges "${def.join.left.edge}" and "${def.join.right.edge}" are not congruent`,
    });
    return null;
  }

  const leftDims = nodeDims(defs, leftChild, visiting, errors, path);
  const rightDims = nodeDims(defs, rightChild, visiting, errors, path);
  if (leftDims === null || rightDims === null) {
    return null;
  }
  if (!leftDims.width.equals(rightDims.width) || !leftDims.height.equals(rightDims.height)) {
    errors.push({
      code: "dimension-mismatch",
      path,
      message: "joined children must have equal finished dimensions in the spike",
    });
    return null;
  }
  return leftDims;
}

function validateGrid(
  defs: Definitions,
  grid: GridDef,
  errors: Diagnostic[],
  path: string,
): void {
  if (grid.cells.length === 0 || grid.cells.some((row) => row.length === 0)) {
    errors.push({ code: "gap-or-overlap", path, message: "grid must be non-empty" });
    return;
  }
  const columns = grid.cells[0].length;
  if (grid.cells.some((row) => row.length !== columns)) {
    errors.push({ code: "gap-or-overlap", path, message: "grid rows must have equal length" });
    return;
  }

  let cellDims: FinishedDims | null = null;
  for (const [rowIndex, row] of grid.cells.entries()) {
    for (const [columnIndex, cell] of row.entries()) {
      const dims = unitDims(
        defs,
        cell.unit,
        new Set(),
        errors,
        `${path}/cells/${rowIndex}/${columnIndex}`,
      );
      if (dims === null) {
        continue;
      }
      if (cellDims === null) {
        cellDims = dims;
      } else if (!cellDims.width.equals(dims.width) || !cellDims.height.equals(dims.height)) {
        errors.push({
          code: "gap-or-overlap",
          path: `${path}/cells/${rowIndex}/${columnIndex}`,
          message: "grid cells must have uniform finished dimensions in the spike",
        });
      }
    }
  }
  if (cellDims === null || errors.length > 0) {
    return;
  }

  const declared = Rational.parsePositive(grid.finishedSizeIn);
  const width = cellDims.width.mul(Rational.of(BigInt(columns)));
  const height = cellDims.height.mul(Rational.of(BigInt(grid.cells.length)));
  if (!width.equals(declared) || !height.equals(declared)) {
    errors.push({
      code: "gap-or-overlap",
      path,
      message: `cells total ${width.toString()} x ${height.toString()} but grid declares ${declared.toString()}`,
    });
  }
}

export function validateBlock(defs: Definitions, blockId: string): Diagnostic[] {
  const errors: Diagnostic[] = [];
  const grid = defs.blocks[blockId];
  if (grid === undefined) {
    return [
      { code: "unknown-reference", path: `/blocks/${blockId}`, message: `unknown block "${blockId}"` },
    ];
  }
  validateGrid(defs, grid, errors, `/blocks/${blockId}`);
  return errors;
}

function deriveUnitPieces(
  defs: Definitions,
  unitId: string,
  transform: D4Transform,
  idPrefix: string,
  pieces: DerivedPiece[],
  steps: InstructionStep[],
): void {
  const def = defs.units[unitId];
  def.children.forEach((child, index) => {
    const childTransform = composeD4(transform, child.transform);
    if (isPieceRef(child)) {
      const shape = defs.shapes[child.shape];
      pieces.push({
        id: `${idPrefix}#${index}`,
        shape: child.shape,
        family: shape.family,
        parameters: shape.parameters,
        fabric: child.fabric,
        transform: childTransform,
      });
    } else {
      deriveUnitPieces(defs, child.unit, childTransform, `${idPrefix}#${index}/${child.unit}`, pieces, steps);
    }
  });
  steps.push({
    stage: "unit",
    unitId,
    left: { pieceId: `${idPrefix}#${def.join.left.child}`, edge: def.join.left.edge },
    right: { pieceId: `${idPrefix}#${def.join.right.child}`, edge: def.join.right.edge },
    allowanceIn: def.join.allowanceIn,
  });
}

export function deriveBlock(defs: Definitions, blockId: string): DerivedBlock {
  const errors = validateBlock(defs, blockId);
  if (errors.length > 0) {
    throw new ConstructionError(errors);
  }
  const grid = defs.blocks[blockId];
  const pieces: DerivedPiece[] = [];
  const steps: InstructionStep[] = [];
  grid.cells.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      deriveUnitPieces(
        defs,
        cell.unit,
        cell.transform,
        `${blockId}[${rowIndex}][${columnIndex}]/${cell.unit}`,
        pieces,
        steps,
      );
    });
  });
  steps.push({
    stage: "block",
    blockId,
    rows: grid.cells.length,
    columns: grid.cells[0].length,
  });
  return {
    blockId,
    finishedSizeIn: Rational.parsePositive(grid.finishedSizeIn),
    pieces,
    steps,
  };
}
