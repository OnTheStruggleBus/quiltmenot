import { Rational } from "../geometry/rational.js";

const INCHES_PER_YARD = Rational.parse("36/1");
const METERS_PER_INCH = Rational.parse("127/5000");

function ceilingRatio(a: Rational, b: Rational): bigint {
  const numerator = a.numerator * b.denominator;
  const denominator = a.denominator * b.numerator;
  return (numerator + denominator - 1n) / denominator;
}

export interface YardageInput {
  requiredLengthIn: Rational;
  contingencyPercent: number;
  purchaseIncrementYd: string;
}

export interface YardagePlan {
  beforeContingencyIn: Rational;
  contingencyPercent: number;
  afterContingencyIn: Rational;
  purchase: { value: Rational; unit: "yd" };
  purchaseLengthIn: Rational;
  purchaseLengthM: Rational;
}

export function planYardage(input: YardageInput): YardagePlan {
  if (!Number.isInteger(input.contingencyPercent) || input.contingencyPercent < 0) {
    throw new RangeError("contingencyPercent must be a non-negative integer");
  }
  const incrementYd = Rational.parsePositive(input.purchaseIncrementYd);
  const incrementIn = incrementYd.mul(INCHES_PER_YARD);
  const afterContingency = input.requiredLengthIn.mul(
    Rational.of(BigInt(100 + input.contingencyPercent), 100n),
  );
  const increments = ceilingRatio(afterContingency, incrementIn);
  const purchaseLengthIn = incrementIn.mul(Rational.of(increments));
  return {
    beforeContingencyIn: input.requiredLengthIn,
    contingencyPercent: input.contingencyPercent,
    afterContingencyIn: afterContingency,
    purchase: { value: purchaseLengthIn.div(INCHES_PER_YARD), unit: "yd" },
    purchaseLengthIn,
    purchaseLengthM: purchaseLengthIn.mul(METERS_PER_INCH),
  };
}
