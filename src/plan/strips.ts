import { Rational } from "../geometry/rational.js";

function floorRatio(a: Rational, b: Rational): number {
  const quotient = (a.numerator * b.denominator) / (a.denominator * b.numerator);
  if (quotient > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("strip capacity exceeds the safe planning range");
  }
  return Number(quotient);
}

export interface StripSubcutInput {
  stripWidthIn: string;
  subcutLengthIn: string;
  requiredPieces: number;
  usableWofIn: string;
}

export interface StripSubcutPlan {
  stripWidthIn: Rational;
  subcutLengthIn: Rational;
  perStripCapacity: number;
  stripCount: number;
  actualSubcutsPerStrip: number[];
  requiredPieces: number;
  capacityPieces: number;
  unusedCapacityPieces: number;
}

export function planStripSubcuts(input: StripSubcutInput): StripSubcutPlan {
  const stripWidth = Rational.parsePositive(input.stripWidthIn);
  const subcutLength = Rational.parsePositive(input.subcutLengthIn);
  const usableWof = Rational.parsePositive(input.usableWofIn);
  if (!Number.isInteger(input.requiredPieces) || input.requiredPieces < 1) {
    throw new RangeError("requiredPieces must be a positive integer");
  }
  const perStripCapacity = floorRatio(usableWof, subcutLength);
  if (perStripCapacity < 1) {
    throw new RangeError("subcut length exceeds usable width of fabric");
  }
  const fullStrips = Math.floor(input.requiredPieces / perStripCapacity);
  const remainder = input.requiredPieces % perStripCapacity;
  const actualSubcutsPerStrip = Array.from({ length: fullStrips }, () => perStripCapacity);
  if (remainder > 0) {
    actualSubcutsPerStrip.push(remainder);
  }
  const stripCount = actualSubcutsPerStrip.length;
  const capacityPieces = stripCount * perStripCapacity;
  return {
    stripWidthIn: stripWidth,
    subcutLengthIn: subcutLength,
    perStripCapacity,
    stripCount,
    actualSubcutsPerStrip,
    requiredPieces: input.requiredPieces,
    capacityPieces,
    unusedCapacityPieces: capacityPieces - input.requiredPieces,
  };
}

export interface MixedSubcutInput {
  stripWidthIn: string;
  pieces: { cutLengthIn: string; count: number }[];
  usableWofIn: string;
}

export interface MixedStrip {
  subcuts: Rational[];
  residualIn: Rational;
}

export interface MixedSubcutPlan {
  strategy: "first-fit-decreasing";
  optimalNestingClaimed: false;
  strips: MixedStrip[];
  totalPieces: number;
}

export function planMixedSubcuts(input: MixedSubcutInput): MixedSubcutPlan {
  const usableWof = Rational.parsePositive(input.usableWofIn);
  Rational.parsePositive(input.stripWidthIn);
  const lengths: Rational[] = [];
  for (const group of input.pieces) {
    const length = Rational.parsePositive(group.cutLengthIn);
    if (!Number.isInteger(group.count) || group.count < 1) {
      throw new RangeError("piece counts must be positive integers");
    }
    for (let i = 0; i < group.count; i += 1) {
      lengths.push(length);
    }
  }
  lengths.sort((a, b) => b.compare(a));

  const strips: MixedStrip[] = [];
  for (const length of lengths) {
    const target = strips.find((strip) => strip.residualIn.compare(length) >= 0);
    if (target === undefined) {
      if (length.compare(usableWof) > 0) {
        throw new RangeError("a subcut length exceeds usable width of fabric");
      }
      strips.push({ subcuts: [length], residualIn: usableWof.sub(length) });
    } else {
      target.subcuts.push(length);
      target.residualIn = target.residualIn.sub(length);
    }
  }

  return {
    strategy: "first-fit-decreasing",
    optimalNestingClaimed: false,
    strips,
    totalPieces: lengths.length,
  };
}
