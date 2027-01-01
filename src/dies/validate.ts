import { Rational } from "../geometry/rational.js";

const DIE_ID_PATTERN = /^[a-z0-9.-]+:[a-z0-9.-]+$/;
const FAMILIES = new Set(["square", "rectangle", "hst", "qst", "custom-outline"]);
const HANDEDNESS = new Set(["achiral", "left", "right"]);
const METADATA_STATUS = new Set(["manufacturer-metadata", "community-measured", "user-authored"]);
const GEOMETRY_VERIFICATION = new Set([
  "derived-unverified",
  "community-measured",
  "physically-tested",
  "physically-verified",
]);
const FAMILY_REQUIRED_PARAMETERS: Record<string, string[]> = {
  square: ["finishedSquareIn"],
  hst: ["finishedSquareIn"],
  qst: ["finishedSquareIn"],
  rectangle: ["finishedWidthIn", "finishedHeightIn"],
  "custom-outline": [],
};
const FEED_POLICIES = new Set(["lengthwise", "crosswise"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function checkPositiveRational(value: unknown, path: string, errors: string[]): void {
  if (typeof value !== "string") {
    errors.push(`${path} must be a rational string`);
    return;
  }
  try {
    Rational.parsePositive(value);
  } catch {
    errors.push(`${path} is not a positive rational: ${JSON.stringify(value)}`);
  }
}

export function validateDieRecord(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) {
    return ["die record must be an object"];
  }
  if (value.schema !== "qmn.die/v1") {
    errors.push(`schema must be "qmn.die/v1"`);
  }
  if (typeof value.id !== "string" || !DIE_ID_PATTERN.test(value.id)) {
    errors.push("id must match ^[a-z0-9.-]+:[a-z0-9.-]+$");
  }
  for (const field of ["manufacturer", "itemNumber"] as const) {
    if (typeof value[field] !== "string" || value[field].length === 0) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (!isRecord(value.board)) {
    errors.push("board is required");
  } else {
    checkPositiveRational(value.board.widthIn, "board.widthIn", errors);
    checkPositiveRational(value.board.heightIn, "board.heightIn", errors);
    if (
      !Array.isArray(value.board.compatibleCutters) ||
      value.board.compatibleCutters.length === 0 ||
      value.board.compatibleCutters.some((c) => typeof c !== "string")
    ) {
      errors.push("board.compatibleCutters must be a non-empty string array");
    } else if (new Set(value.board.compatibleCutters).size !== value.board.compatibleCutters.length) {
      errors.push("board.compatibleCutters must not contain duplicates");
    }
  }

  if (!isRecord(value.shape)) {
    errors.push("shape is required");
  } else {
    const shape = value.shape;
    if (typeof shape.family !== "string" || !FAMILIES.has(shape.family)) {
      errors.push("shape.family is not a supported family");
    }
    if (typeof shape.recipe !== "string" || shape.recipe.length === 0) {
      errors.push("shape.recipe must be a non-empty string");
    }
    if (!isRecord(shape.parameters) || Object.keys(shape.parameters).length === 0) {
      errors.push("shape.parameters must be a non-empty object");
    } else {
      for (const [key, parameter] of Object.entries(shape.parameters)) {
        checkPositiveRational(parameter, `shape.parameters.${key}`, errors);
      }
      if (typeof shape.family === "string" && FAMILIES.has(shape.family)) {
        for (const required of FAMILY_REQUIRED_PARAMETERS[shape.family]) {
          if (shape.parameters[required] === undefined) {
            errors.push(`shape.parameters.${required} is required for family "${shape.family}"`);
          }
        }
      }
    }
    checkPositiveRational(shape.seamAllowanceIn, "shape.seamAllowanceIn", errors);
    if (isRecord(shape.unfinishedUnit)) {
      checkPositiveRational(shape.unfinishedUnit.widthIn, "shape.unfinishedUnit.widthIn", errors);
      checkPositiveRational(shape.unfinishedUnit.heightIn, "shape.unfinishedUnit.heightIn", errors);
    }
    if (shape.traditionalSourceSquareIn !== undefined) {
      checkPositiveRational(
        shape.traditionalSourceSquareIn,
        "shape.traditionalSourceSquareIn",
        errors,
      );
    }
    if (
      typeof shape.featureRecipeVersion !== "string" ||
      shape.featureRecipeVersion.length === 0
    ) {
      errors.push("shape.featureRecipeVersion must be a non-empty string");
    }
    if (typeof shape.handedness !== "string" || !HANDEDNESS.has(shape.handedness)) {
      errors.push("shape.handedness must be achiral, left, or right");
    }
  }

  if (!isRecord(value.yield)) {
    errors.push("yield is required");
  } else if (
    typeof value.yield.bladeInstances !== "number" ||
    !Number.isInteger(value.yield.bladeInstances) ||
    value.yield.bladeInstances < 1
  ) {
    errors.push("yield.bladeInstances must be an integer >= 1");
  } else if (
    value.yield.recommendedMaxCottonLayers !== undefined &&
    (typeof value.yield.recommendedMaxCottonLayers !== "number" ||
      !Number.isInteger(value.yield.recommendedMaxCottonLayers) ||
      value.yield.recommendedMaxCottonLayers < 1)
  ) {
    errors.push("yield.recommendedMaxCottonLayers must be an integer >= 1");
  }

  if (value.feed !== undefined) {
    if (
      !isRecord(value.feed) ||
      typeof value.feed.policy !== "string" ||
      !FEED_POLICIES.has(value.feed.policy)
    ) {
      errors.push("feed.policy must be lengthwise or crosswise");
    }
  }

  if (value.grain !== undefined && isRecord(value.grain) && value.grain.allowedAxes !== undefined) {
    if (
      !Array.isArray(value.grain.allowedAxes) ||
      value.grain.allowedAxes.some((axis) => axis !== 0 && axis !== 1)
    ) {
      errors.push("grain.allowedAxes entries must be 0 or 1");
    }
  }

  if (!isRecord(value.provenance)) {
    errors.push("provenance is required");
  } else {
    const provenance = value.provenance;
    if (
      typeof provenance.metadataStatus !== "string" ||
      !METADATA_STATUS.has(provenance.metadataStatus)
    ) {
      errors.push("provenance.metadataStatus is not a supported status");
    }
    if (
      typeof provenance.geometryVerification !== "string" ||
      !GEOMETRY_VERIFICATION.has(provenance.geometryVerification)
    ) {
      errors.push("provenance.geometryVerification is not a supported state");
    }
    if (!Array.isArray(provenance.sources) || provenance.sources.length === 0) {
      errors.push("provenance.sources must be a non-empty array");
    } else {
      provenance.sources.forEach((source, index) => {
        if (!isRecord(source)) {
          errors.push(`provenance.sources[${index}] must be an object`);
          return;
        }
        if (typeof source.uri !== "string" || source.uri.length === 0) {
          errors.push(`provenance.sources[${index}].uri must be a non-empty string`);
        }
        if (
          typeof source.retrievedOn !== "string" ||
          !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(source.retrievedOn)
        ) {
          errors.push(`provenance.sources[${index}].retrievedOn must be an ISO date`);
        }
        if (
          !Array.isArray(source.fields) ||
          source.fields.length === 0 ||
          source.fields.some((field) => typeof field !== "string")
        ) {
          errors.push(`provenance.sources[${index}].fields must be a non-empty string array`);
        }
      });
    }
  }

  return errors;
}
