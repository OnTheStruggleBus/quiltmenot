export { shapeEdges, shapeFinishedSize, rectEdges, edgeLengthEquals } from "./shapes.js";
export type { EdgeLength, FinishedDims, NamedEdge } from "./shapes.js";
export { isPieceRef } from "./recipe.js";
export type {
  Definitions,
  GridDef,
  JoinDef,
  NodeRef,
  PieceRef,
  ShapeDef,
  UnitRef,
} from "./recipe.js";
export { ConstructionError, deriveBlock, validateBlock } from "./derive.js";
export { aggregateStraightSet } from "./quilt.js";
export type { BlockInstance, FabricRequirement, QuiltAggregation, StraightSetLayout } from "./quilt.js";
export type {
  BlockAssemblyStep,
  DerivedBlock,
  DerivedPiece,
  Diagnostic,
  DiagnosticCode,
  InstructionStep,
  UnitJoinStep,
} from "./derive.js";
