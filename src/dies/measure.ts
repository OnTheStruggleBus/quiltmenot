import { Sqrt2 } from "../geometry/algebraic.js";
import { Rational } from "../geometry/rational.js";
import { hstFinishedVertices, offsetConvex, qstFinishedVertices } from "../geometry/offset.js";

export type MeasurementKind =
  | "finished-unit"
  | "unfinished-unit"
  | "traditional-source-square"
  | "analytic-pre-feature"
  | "measured-physical-outline"
  | "rotary-cut-outline"
  | "rough-cut";

export interface DimensionMeasurement {
  kind: MeasurementKind;
  width: Sqrt2;
  height: Sqrt2;
  source?: string;
}

export interface ShapeMeasurements {
  finishedUnit: DimensionMeasurement;
  unfinishedUnit: DimensionMeasurement;
  traditionalSourceSquare: DimensionMeasurement;
  analyticPreFeature: DimensionMeasurement;
}

const QUARTER_INCH = Rational.parse("1/4");
const HST_SOURCE_EXTRA = Rational.parse("7/8");
const QST_SOURCE_EXTRA = Rational.parse("5/4");

function requireQuarterInch(allowance: Rational): void {
  if (!allowance.equals(QUARTER_INCH)) {
    throw new RangeError(
      "traditional source-square formulas are defined only for a 1/4-inch seam allowance",
    );
  }
}

function squareMeasurement(kind: MeasurementKind, side: Sqrt2): DimensionMeasurement {
  return { kind, width: side, height: side };
}

export function hstMeasurements(
  finishedSquareIn: string,
  allowanceIn: string,
): ShapeMeasurements {
  const side = Rational.parsePositive(finishedSquareIn);
  const allowance = Rational.parsePositive(allowanceIn);
  requireQuarterInch(allowance);
  const unfinished = side.add(allowance.mul(Rational.of(2n)));
  const template = offsetConvex(hstFinishedVertices(finishedSquareIn), allowance);
  return {
    finishedUnit: squareMeasurement("finished-unit", Sqrt2.fromRational(side)),
    unfinishedUnit: squareMeasurement("unfinished-unit", Sqrt2.fromRational(unfinished)),
    traditionalSourceSquare: squareMeasurement(
      "traditional-source-square",
      Sqrt2.fromRational(side.add(HST_SOURCE_EXTRA)),
    ),
    analyticPreFeature: {
      kind: "analytic-pre-feature",
      width: template.vertices[0].x.sub(template.vertices[2].x),
      height: template.vertices[1].y.sub(template.vertices[2].y),
    },
  };
}

export function qstMeasurements(
  finishedSquareIn: string,
  allowanceIn: string,
): ShapeMeasurements {
  const side = Rational.parsePositive(finishedSquareIn);
  const allowance = Rational.parsePositive(allowanceIn);
  requireQuarterInch(allowance);
  const unfinished = side.add(allowance.mul(Rational.of(2n)));
  const template = offsetConvex(qstFinishedVertices(finishedSquareIn), allowance);
  return {
    finishedUnit: squareMeasurement("finished-unit", Sqrt2.fromRational(side)),
    unfinishedUnit: squareMeasurement("unfinished-unit", Sqrt2.fromRational(unfinished)),
    traditionalSourceSquare: squareMeasurement(
      "traditional-source-square",
      Sqrt2.fromRational(side.add(QST_SOURCE_EXTRA)),
    ),
    analyticPreFeature: {
      kind: "analytic-pre-feature",
      width: template.vertices[0].x.sub(template.vertices[2].x),
      height: template.vertices[1].y.sub(template.vertices[2].y),
    },
  };
}

export interface CutSizeImport {
  cutSizeIn: string;
  kind?: MeasurementKind;
  source?: string;
}

export type CutSizeInterpretation =
  | { ok: true; measurement: DimensionMeasurement }
  | { ok: false; reason: string; preservedMetadata: { cutSizeIn: string } };

export function interpretCutSize(input: CutSizeImport): CutSizeInterpretation {
  let value: Rational;
  try {
    value = Rational.parsePositive(input.cutSizeIn);
  } catch {
    return {
      ok: false,
      reason: "cut size is not a positive rational",
      preservedMetadata: { cutSizeIn: input.cutSizeIn },
    };
  }
  if (input.kind === undefined || input.source === undefined) {
    return {
      ok: false,
      reason:
        "a bare cut size cannot generate blade geometry; a declared measurement kind and source are required",
      preservedMetadata: { cutSizeIn: input.cutSizeIn },
    };
  }
  return {
    ok: true,
    measurement: {
      kind: input.kind,
      width: Sqrt2.fromRational(value),
      height: Sqrt2.fromRational(value),
      source: input.source,
    },
  };
}
