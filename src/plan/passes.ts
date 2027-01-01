export interface LayerPolicy {
  selectedLayers: number;
  testedMaxLayers?: number;
  manufacturerMaxLayers?: number;
}

export interface PassGroupInput {
  dieId: string;
  fabricId: string;
  groupKey: string;
  requiredPieces: number;
  bladeInstances: number;
  layerPolicy: LayerPolicy;
}

export interface PassGroup {
  dieId: string;
  fabricId: string;
  groupKey: string;
  requiredPieces: number;
  piecesPerPass: number;
  passes: number;
  layerPolicy: LayerPolicy;
  warnings: string[];
}

export interface PassPlan {
  baseline: "conservative-unbatched";
  optimalNestingClaimed: false;
  groups: PassGroup[];
  totalPasses: number;
}

export function planPassGroup(input: PassGroupInput): PassGroup {
  if (!Number.isInteger(input.requiredPieces) || input.requiredPieces < 1) {
    throw new RangeError("requiredPieces must be a positive integer");
  }
  if (!Number.isInteger(input.bladeInstances) || input.bladeInstances < 1) {
    throw new RangeError("bladeInstances must be a positive integer");
  }
  const { selectedLayers, testedMaxLayers, manufacturerMaxLayers } = input.layerPolicy;
  if (!Number.isInteger(selectedLayers) || selectedLayers < 1) {
    throw new RangeError("layerPolicy.selectedLayers must be a positive integer");
  }
  const warnings: string[] = [];
  if (testedMaxLayers !== undefined && selectedLayers > testedMaxLayers) {
    warnings.push(
      `selected layer count ${selectedLayers} exceeds the tested maximum ${testedMaxLayers} for this fabric and die`,
    );
  }
  if (manufacturerMaxLayers !== undefined && selectedLayers > manufacturerMaxLayers) {
    warnings.push(
      `selected layer count ${selectedLayers} exceeds the manufacturer recommended maximum ${manufacturerMaxLayers}`,
    );
  }
  const piecesPerPass = input.bladeInstances * selectedLayers;
  return {
    dieId: input.dieId,
    fabricId: input.fabricId,
    groupKey: input.groupKey,
    requiredPieces: input.requiredPieces,
    piecesPerPass,
    passes: Math.ceil(input.requiredPieces / piecesPerPass),
    layerPolicy: input.layerPolicy,
    warnings,
  };
}

export function planPasses(groups: PassGroupInput[]): PassPlan {
  const planned = groups.map(planPassGroup);
  return {
    baseline: "conservative-unbatched",
    optimalNestingClaimed: false,
    groups: planned,
    totalPasses: planned.reduce((total, group) => total + group.passes, 0),
  };
}
