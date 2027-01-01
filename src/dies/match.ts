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

export function matchExact(requirement: ShapeRequirement, dies: DieRecord[]): DieMatch | null {
  const key = requirementKey(requirement);
  for (const die of dies) {
    if (requirementKey(requirementOf(die)) !== key) {
      continue;
    }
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
  return null;
}
