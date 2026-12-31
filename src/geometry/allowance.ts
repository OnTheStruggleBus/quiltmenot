import { Rational } from "./rational.js";

export interface FinishedSize {
  width: Rational;
  height: Rational;
}

export interface CutSize {
  width: Rational;
  height: Rational;
}

export function allowancedCut(finished: FinishedSize, allowance: Rational): CutSize {
  return {
    width: finished.width.add(allowance).add(allowance),
    height: finished.height.add(allowance).add(allowance),
  };
}
