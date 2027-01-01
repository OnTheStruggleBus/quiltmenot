import { D4_TRANSFORMS, applyAxis, applyDirection, isReflection } from "../geometry/d4.js";
import type { Axis, D4Transform, Direction } from "../geometry/d4.js";
import { Rational } from "../geometry/rational.js";
import type { DieFamily, DieRecord, GeometryVerification, Handedness, MetadataStatus } from "./record.js";

export interface ShapeRequirement {
  family: DieFamily;
  canonicalParameters: Record<string, string>;
  seamAllowanceIn: string;
  requiredHandedness: Handedness;
}

export interface DieMatch {
  method: "die";
  match: "exact-parametric";
  requirementKey: string;
  candidateKey: string;
  dieId: string;
  featureRecipeVersion: string;
  geometryVerification: GeometryVerification;
  metadataStatus: MetadataStatus;
}

function canonicalParameters(parameters: Record<string, string>): string {
  return Object.keys(parameters)
    .sort()
    .map((key) => `${key}=${Rational.parsePositive(parameters[key]).toString()}`)
    .join(",");
}

export function requirementKey(requirement: ShapeRequirement): string {
  const allowance = Rational.parsePositive(requirement.seamAllowanceIn).toString();
  return (
    `${requirement.family}{${canonicalParameters(requirement.canonicalParameters)}}` +
    `/sa=${allowance}/handedness=${requirement.requiredHandedness}`
  );
}

function requirementOf(die: DieRecord): ShapeRequirement {
  return {
    family: die.shape.family,
    canonicalParameters: die.shape.parameters,
    seamAllowanceIn: die.shape.seamAllowanceIn,
    requiredHandedness: die.shape.handedness,
  };
}

export function candidateKey(die: DieRecord): string {
  return `${requirementKey(requirementOf(die))}||${die.id}@${die.shape.featureRecipeVersion}`;
}

function dieMatchFor(die: DieRecord, key: string): DieMatch {
  return {
    method: "die",
    match: "exact-parametric",
    requirementKey: key,
    candidateKey: candidateKey(die),
    dieId: die.id,
    featureRecipeVersion: die.shape.featureRecipeVersion,
    geometryVerification: die.provenance.geometryVerification,
    metadataStatus: die.provenance.metadataStatus,
  };
}

export function matchExact(requirement: ShapeRequirement, dies: DieRecord[]): DieMatch | null {
  const key = requirementKey(requirement);
  for (const die of dies) {
    if (requirementKey(requirementOf(die)) === key) {
      return dieMatchFor(die, key);
    }
  }
  return null;
}

export interface PlacementConstraints {
  grainAxis?: Axis;
  printUp?: Direction;
  fabricFace?: "up" | "down";
}

export interface PlacementMatch extends DieMatch {
  allowedTransforms: D4Transform[];
  faceChange: "none" | "right-side-down";
}

export function matchPlacement(
  requirement: ShapeRequirement,
  constraints: PlacementConstraints,
  inventory: { cutters: string[] },
  dies: DieRecord[],
): PlacementMatch | null {
  const key = requirementKey(requirement);
  for (const die of dies) {
    if (requirementKey(requirementOf(die)) !== key) {
      continue;
    }
    if (!die.board.compatibleCutters.some((cutter) => inventory.cutters.includes(cutter))) {
      continue;
    }

    const allowedAxes: Axis[] = die.grain?.allowedAxes ?? [0, 1];
    const mirrorAllowed =
      requirement.requiredHandedness === "achiral" ||
      (die.grain?.mirroredCuttingAllowed ?? false);
    const width = Rational.parse(die.board.widthIn);
    const height = Rational.parse(die.board.heightIn);
    const squareBoard = width.equals(height);
    const longAxis = height.compare(width) > 0 ? 1 : 0;

    const allowedTransforms = D4_TRANSFORMS.filter((transform) => {
      const reflection = isReflection(transform);
      if (reflection && !mirrorAllowed) {
        return false;
      }
      if (reflection && constraints.fabricFace === "up") {
        return false;
      }
      if (!reflection && constraints.fabricFace === "down") {
        return false;
      }
      if (constraints.grainAxis !== undefined) {
        const worldAxis = applyAxis(transform, constraints.grainAxis);
        if (!allowedAxes.includes(worldAxis)) {
          return false;
        }
        if (die.feed !== undefined && !squareBoard) {
          if (die.feed.policy === "lengthwise" && worldAxis !== longAxis) {
            return false;
          }
          if (die.feed.policy === "crosswise" && worldAxis === longAxis) {
            return false;
          }
        }
      }
      if (
        constraints.printUp !== undefined &&
        applyDirection(transform, "y+") !== constraints.printUp
      ) {
        return false;
      }
      return true;
    });

    if (allowedTransforms.length === 0) {
      continue;
    }

    return {
      ...dieMatchFor(die, key),
      allowedTransforms,
      faceChange: allowedTransforms.every(isReflection) ? "right-side-down" : "none",
    };
  }
  return null;
}
