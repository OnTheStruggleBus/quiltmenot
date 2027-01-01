import { Rational } from "../geometry/rational.js";
import { parseScalar } from "../model/units.js";

const INCHES_PER_YARD = Rational.parse("36/1");
const METERS_PER_INCH = Rational.parse("127/5000");
const INCHES_PER_PURCHASE_UNIT: Record<PurchaseUnit, Rational> = {
  yd: INCHES_PER_YARD,
  m: Rational.parse("5000/127"),
};

function ceilingRatio(a: Rational, b: Rational): bigint {
  const numerator = a.numerator * b.denominator;
  const denominator = a.denominator * b.numerator;
  return (numerator + denominator - 1n) / denominator;
}

export type PurchaseUnit = "yd" | "m";

export interface PurchaseIncrement {
  value: string;
  unit: PurchaseUnit;
}

export interface YardageInput {
  requiredLengthIn: Rational;
  contingencyPercent: number;
  purchaseIncrement: PurchaseIncrement;
}

export interface YardagePlan {
  beforeContingencyIn: Rational;
  contingencyPercent: number;
  afterContingencyIn: Rational;
  purchase: { value: Rational; unit: PurchaseUnit };
  purchaseLengthIn: Rational;
  purchaseLengthM: Rational;
}

export function planYardage(input: YardageInput): YardagePlan {
  if (!Number.isInteger(input.contingencyPercent) || input.contingencyPercent < 0) {
    throw new RangeError("contingencyPercent must be a non-negative integer");
  }
  const incrementIn = parseScalar(input.purchaseIncrement.value).mul(
    INCHES_PER_PURCHASE_UNIT[input.purchaseIncrement.unit],
  );
  if (incrementIn.compare(Rational.of(0n)) <= 0) {
    throw new RangeError("purchase increment must be positive");
  }
  const perUnit = INCHES_PER_PURCHASE_UNIT[input.purchaseIncrement.unit];
  const afterContingency = input.requiredLengthIn.mul(
    Rational.of(BigInt(100 + input.contingencyPercent), 100n),
  );
  const increments = ceilingRatio(afterContingency, incrementIn);
  const purchaseLengthIn = incrementIn.mul(Rational.of(increments));
  return {
    beforeContingencyIn: input.requiredLengthIn,
    contingencyPercent: input.contingencyPercent,
    afterContingencyIn: afterContingency,
    purchase: { value: purchaseLengthIn.div(perUnit), unit: input.purchaseIncrement.unit },
    purchaseLengthIn,
    purchaseLengthM: purchaseLengthIn.mul(METERS_PER_INCH),
  };
}
