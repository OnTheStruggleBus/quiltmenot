import { Rational } from "../geometry/rational.js";

export function roundToIncrement(value: Rational, increment: Rational): Rational {
  const numerator = value.numerator * increment.denominator;
  const denominator = value.denominator * increment.numerator;
  let units = numerator / denominator;
  const remainder = numerator % denominator;
  if (remainder * 2n >= denominator) {
    units += 1n;
  }
  return increment.mul(Rational.of(units));
}

export function ceilToIncrement(value: Rational, increment: Rational): Rational {
  const numerator = value.numerator * increment.denominator;
  const denominator = value.denominator * increment.numerator;
  let units = numerator / denominator;
  if (numerator % denominator !== 0n) {
    units += 1n;
  }
  return increment.mul(Rational.of(units));
}

export interface RoundingPreflightInput {
  pieceCount: number;
  blockSizeIn: string;
  allowanceIn: string;
  rulerIncrementIn: string;
  errorBudgetIn: string;
}

export type RoundingSuggestion = "exact-values" | "true-scale-templates" | "ruler-friendly-size";

export interface RoundingPreflight {
  pieceCount: number;
  exactCutIn: Rational;
  roundedCutIn: Rational;
  roundedFinishedIn: Rational;
  assembledIn: Rational;
  intendedIn: Rational;
  accumulatedErrorIn: Rational;
  withinBudget: boolean;
  suggestions: RoundingSuggestion[];
  rulerFriendlyBlockSizeIn?: Rational;
}

export function preflightRounding(input: RoundingPreflightInput): RoundingPreflight {
  if (!Number.isInteger(input.pieceCount) || input.pieceCount < 1) {
    throw new RangeError("pieceCount must be a positive integer");
  }
  const block = Rational.parsePositive(input.blockSizeIn);
  const allowance = Rational.parsePositive(input.allowanceIn);
  const increment = Rational.parsePositive(input.rulerIncrementIn);
  const budget = Rational.parsePositive(input.errorBudgetIn);
  const count = Rational.of(BigInt(input.pieceCount));

  const finished = block.div(count);
  const exactCut = finished.add(allowance.mul(Rational.of(2n)));
  const roundedCut = roundToIncrement(exactCut, increment);
  const roundedFinished = roundedCut.sub(allowance.mul(Rational.of(2n)));
  const assembled = roundedFinished.mul(count);
  const difference = assembled.sub(block);
  const accumulatedError = difference.isNegative ? difference.negate() : difference;
  const withinBudget = accumulatedError.compare(budget) <= 0;

  const suggestions: RoundingSuggestion[] = [];
  let rulerFriendlyBlockSize: Rational | undefined;
  if (!withinBudget) {
    suggestions.push("exact-values", "true-scale-templates", "ruler-friendly-size");
    rulerFriendlyBlockSize = ceilToIncrement(finished, increment).mul(count);
  }

  return {
    pieceCount: input.pieceCount,
    exactCutIn: exactCut,
    roundedCutIn: roundedCut,
    roundedFinishedIn: roundedFinished,
    assembledIn: assembled,
    intendedIn: block,
    accumulatedErrorIn: accumulatedError,
    withinBudget,
    suggestions,
    rulerFriendlyBlockSizeIn: rulerFriendlyBlockSize,
  };
}
