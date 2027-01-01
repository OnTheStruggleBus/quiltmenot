import { Rational } from "../geometry/rational.js";
import type { D4Transform } from "../geometry/d4.js";
import type { DieFamily } from "../dies/record.js";
import { ConstructionError, deriveBlock } from "./derive.js";
import type { Diagnostic, DerivedBlock } from "./derive.js";
import type { Definitions } from "./recipe.js";

export interface BlockInstance {
  block: string;
  transform: D4Transform;
  colorway?: Record<string, string>;
}

export interface StraightSetLayout {
  kind: "straight-set";
  rows: BlockInstance[][];
}

export interface FabricRequirement {
  block: string;
  shape: string;
  family: DieFamily;
  fabric: string;
  piecesPerInstance: number;
  instances: number;
  count: number;
}

export interface QuiltAggregation {
  blockInstances: number;
  requirements: FabricRequirement[];
  totalsByFabric: Record<string, number>;
  totalPieces: number;
  finishedSizeIn: { width: Rational; height: Rational };
}

function fail(diagnostics: Diagnostic[]): never {
  throw new ConstructionError(diagnostics);
}

export function aggregateStraightSet(
  defs: Definitions,
  layout: StraightSetLayout,
): QuiltAggregation {
  const path = "/layout";
  if (layout.rows.length === 0 || layout.rows.some((row) => row.length === 0)) {
    fail([{ code: "gap-or-overlap", path, message: "layout must be non-empty" }]);
  }
  const columns = layout.rows[0].length;
  if (layout.rows.some((row) => row.length !== columns)) {
    fail([{ code: "gap-or-overlap", path, message: "layout rows must have equal length" }]);
  }

  const derived = new Map<string, DerivedBlock>();
  let blockSize: Rational | null = null;
  for (const [rowIndex, row] of layout.rows.entries()) {
    for (const [columnIndex, instance] of row.entries()) {
      const cellPath = `${path}/rows/${rowIndex}/${columnIndex}`;
      if (!derived.has(instance.block)) {
        if (defs.blocks[instance.block] === undefined) {
          fail([
            {
              code: "unknown-reference",
              path: cellPath,
              message: `unknown block "${instance.block}"`,
            },
          ]);
        }
        const block = deriveBlock(defs, instance.block);
        if (blockSize === null) {
          blockSize = block.finishedSizeIn;
        } else if (!blockSize.equals(block.finishedSizeIn)) {
          fail([
            {
              code: "gap-or-overlap",
              path: cellPath,
              message: "straight-set layouts require uniform block sizes in the spike",
            },
          ]);
        }
        derived.set(instance.block, block);
      }
      if (instance.colorway !== undefined) {
        const fabrics = new Set(derived.get(instance.block)!.pieces.map((piece) => piece.fabric));
        for (const key of Object.keys(instance.colorway)) {
          if (!fabrics.has(key)) {
            fail([
              {
                code: "unknown-reference",
                path: cellPath,
                message: `colorway references fabric "${key}" not used by block "${instance.block}"`,
              },
            ]);
          }
        }
      }
    }
  }

  const requirements = new Map<string, FabricRequirement>();
  const totalsByFabric: Record<string, number> = {};
  let blockInstances = 0;
  for (const row of layout.rows) {
    for (const instance of row) {
      blockInstances += 1;
      const block = derived.get(instance.block)!;
      const remap = instance.colorway ?? {};
      const seen = new Map<string, number>();
      for (const piece of block.pieces) {
        const fabric = remap[piece.fabric] ?? piece.fabric;
        const key = `${instance.block}${piece.shape}${fabric}`;
        seen.set(key, (seen.get(key) ?? 0) + 1);
        totalsByFabric[fabric] = (totalsByFabric[fabric] ?? 0) + 1;
        if (!requirements.has(key)) {
          requirements.set(key, {
            block: instance.block,
            shape: piece.shape,
            family: piece.family,
            fabric,
            piecesPerInstance: 0,
            instances: 0,
            count: 0,
          });
        }
        requirements.get(key)!.count += 1;
      }
      for (const [key, pieces] of seen) {
        const requirement = requirements.get(key)!;
        requirement.instances += 1;
        requirement.piecesPerInstance = pieces;
      }
    }
  }

  const requirementList = [...requirements.values()].sort((a, b) =>
    `${a.block}/${a.shape}/${a.fabric}`.localeCompare(`${b.block}/${b.shape}/${b.fabric}`),
  );
  const totalPieces = requirementList.reduce((total, requirement) => total + requirement.count, 0);
  const size = blockSize!;
  return {
    blockInstances,
    requirements: requirementList,
    totalsByFabric,
    totalPieces,
    finishedSizeIn: {
      width: size.mul(Rational.of(BigInt(columns))),
      height: size.mul(Rational.of(BigInt(layout.rows.length))),
    },
  };
}
