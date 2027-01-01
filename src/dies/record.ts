export type DieFamily = "square" | "rectangle" | "hst" | "qst" | "custom-outline";

export type Handedness = "achiral" | "left" | "right";

export type MetadataStatus = "manufacturer-metadata" | "community-measured" | "user-authored";

export type GeometryVerification =
  | "derived-unverified"
  | "community-measured"
  | "physically-tested"
  | "physically-verified";

export interface DieBoard {
  widthIn: string;
  heightIn: string;
  compatibleCutters: string[];
}

export interface DieShape {
  family: DieFamily;
  recipe: string;
  parameters: Record<string, string>;
  seamAllowanceIn: string;
  unfinishedUnit?: { widthIn: string; heightIn: string };
  traditionalSourceSquareIn?: string;
  featureRecipeVersion: string;
  handedness: Handedness;
}

export interface DieYield {
  bladeInstances: number;
  recommendedMaxCottonLayers?: number;
}

export interface DieGrainPolicy {
  policy: string;
  allowedAxes?: (0 | 1)[];
  mirroredCuttingAllowed?: boolean;
  pairRightSidesRecommended?: boolean;
}

export interface DieFeedPolicy {
  policy: "lengthwise" | "crosswise";
}

export interface DieSource {
  uri: string;
  retrievedOn: string;
  fields: string[];
}

export interface DieProvenance {
  metadataStatus: MetadataStatus;
  geometryVerification: GeometryVerification;
  sources: DieSource[];
}

export interface DieRecord {
  schema: "qmn.die/v1";
  id: string;
  manufacturer: string;
  itemNumber: string;
  board: DieBoard;
  shape: DieShape;
  yield: DieYield;
  grain?: DieGrainPolicy;
  feed?: DieFeedPolicy;
  provenance: DieProvenance;
}
