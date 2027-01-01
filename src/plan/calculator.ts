import { Rational } from "../geometry/rational.js";
import { allowancedCut } from "../geometry/allowance.js";
import { parseScalar, toInches } from "../model/units.js";
import type { LengthUnit } from "../model/units.js";
import type { MeasurementKind } from "../dies/measure.js";
import { planStripSubcuts } from "./strips.js";
import type { StripSubcutPlan } from "./strips.js";
import { planYardage } from "./yardage.js";
import type { PurchaseIncrement, YardagePlan } from "./yardage.js";

export type CalculatorMethod = "square-rectangle-strip" | "hst-two-at-a-time" | "qst-four-at-a-time";

export interface UnitQuantity {
  value: string;
  unit: LengthUnit;
}

export interface CutCalculatorInput {
  method: CalculatorMethod;
  finishedSquareIn?: string;
  finishedWidthIn?: string;
  finishedHeightIn?: string;
  allowance: UnitQuantity;
  requiredPieces: number;
  usableWof: UnitQuantity;
  contingencyPercent: number;
  purchaseIncrement: PurchaseIncrement;
}

export interface CutCalculatorResult {
  method: CalculatorMethod;
  allowanceIn: Rational;
  usableWofIn: Rational;
  cutDimension: { widthIn: Rational; heightIn: Rational; measurementKind: MeasurementKind };
  piecesPerSourceUnit: number;
  sourceUnitsRequired: number;
  strips: StripSubcutPlan;
  yardage: YardagePlan;
}

const HST_SOURCE_EXTRA = Rational.parse("7/8");
const QST_SOURCE_EXTRA = Rational.parse("5/4");
const QUARTER_INCH = Rational.parse("1/4");

function parseUnitQuantity(quantity: UnitQuantity, name: string): Rational {
  const inches = toInches(parseScalar(quantity.value), quantity.unit);
  if (inches.compare(Rational.of(0n)) <= 0) {
    throw new RangeError(`${name} must be positive`);
  }
  return inches;
}

export function calculateCut(input: CutCalculatorInput): CutCalculatorResult {
  const allowance = parseUnitQuantity(input.allowance, "allowance");
  const usableWof = parseUnitQuantity(input.usableWof, "usable width of fabric");

  let cutWidth: Rational;
  let cutHeight: Rational;
  let measurementKind: MeasurementKind;
  let piecesPerSourceUnit = 1;

  if (input.method === "square-rectangle-strip") {
    if (input.finishedWidthIn === undefined || input.finishedHeightIn === undefined) {
      throw new RangeError("square-rectangle-strip requires finishedWidthIn and finishedHeightIn");
    }
    const cut = allowancedCut(
      {
        width: Rational.parsePositive(input.finishedWidthIn),
        height: Rational.parsePositive(input.finishedHeightIn),
      },
      allowance,
    );
    cutWidth = cut.width;
    cutHeight = cut.height;
    measurementKind = "rotary-cut-outline";
  } else {
    if (input.finishedSquareIn === undefined) {
      throw new RangeError("triangle methods require finishedSquareIn");
    }
    if (!allowance.equals(QUARTER_INCH)) {
      throw new RangeError(
        "traditional triangle source formulas are defined only for a 1/4-inch seam allowance",
      );
    }
    const finished = Rational.parsePositive(input.finishedSquareIn);
    const extra = input.method === "hst-two-at-a-time" ? HST_SOURCE_EXTRA : QST_SOURCE_EXTRA;
    const source = finished.add(extra);
    cutWidth = source;
    cutHeight = source;
    measurementKind = "traditional-source-square";
    piecesPerSourceUnit = input.method === "hst-two-at-a-time" ? 2 : 4;
  }

  const sourceUnitsRequired = Math.ceil(input.requiredPieces / piecesPerSourceUnit);
  const strips = planStripSubcuts({
    stripWidthIn: cutWidth.toString(),
    subcutLengthIn: cutHeight.toString(),
    requiredPieces: sourceUnitsRequired,
    usableWofIn: usableWof.toString(),
  });
  const yardage = planYardage({
    requiredLengthIn: strips.stripWidthIn.mul(Rational.of(BigInt(strips.stripCount))),
    contingencyPercent: input.contingencyPercent,
    purchaseIncrement: input.purchaseIncrement,
  });

  return {
    method: input.method,
    allowanceIn: allowance,
    usableWofIn: usableWof,
    cutDimension: { widthIn: cutWidth, heightIn: cutHeight, measurementKind },
    piecesPerSourceUnit,
    sourceUnitsRequired,
    strips,
    yardage,
  };
}
