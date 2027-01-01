import { Rational } from "./rational.js";

export class Sqrt2 {
  readonly rational: Rational;
  readonly root: Rational;

  private constructor(rational: Rational, root: Rational) {
    this.rational = rational;
    this.root = root;
  }

  static of(rational: Rational, root?: Rational): Sqrt2 {
    return new Sqrt2(rational, root ?? Rational.of(0n));
  }

  static fromRational(value: Rational): Sqrt2 {
    return new Sqrt2(value, Rational.of(0n));
  }

  get isZero(): boolean {
    return this.rational.isZero && this.root.isZero;
  }

  add(other: Sqrt2): Sqrt2 {
    return new Sqrt2(this.rational.add(other.rational), this.root.add(other.root));
  }

  sub(other: Sqrt2): Sqrt2 {
    return new Sqrt2(this.rational.sub(other.rational), this.root.sub(other.root));
  }

  mul(other: Sqrt2): Sqrt2 {
    const two = Rational.of(2n);
    return new Sqrt2(
      this.rational.mul(other.rational).add(this.root.mul(other.root).mul(two)),
      this.rational.mul(other.root).add(this.root.mul(other.rational)),
    );
  }

  div(other: Sqrt2): Sqrt2 {
    if (other.isZero) {
      throw new RangeError("division by zero in Q(sqrt2)");
    }
    const denominator = other.rational.mul(other.rational).sub(other.root.mul(other.root).mul(Rational.of(2n)));
    const rational = this.rational
      .mul(other.rational)
      .sub(this.root.mul(other.root).mul(Rational.of(2n)))
      .div(denominator);
    const root = this.root.mul(other.rational).sub(this.rational.mul(other.root)).div(denominator);
    return new Sqrt2(rational, root);
  }

  negate(): Sqrt2 {
    return new Sqrt2(this.rational.negate(), this.root.negate());
  }

  compare(other: Sqrt2): -1 | 0 | 1 {
    const p = this.rational.sub(other.rational);
    const q = this.root.sub(other.root);
    if (q.isZero) {
      return p.compare(Rational.of(0n)) as -1 | 0 | 1;
    }
    if (p.isZero) {
      return q.compare(Rational.of(0n)) as -1 | 0 | 1;
    }
    const pSign = p.compare(Rational.of(0n));
    const qSign = q.compare(Rational.of(0n));
    if (pSign === qSign) {
      return pSign as -1 | 0 | 1;
    }
    const pSquared = p.mul(p);
    const twoQSquared = q.mul(q).mul(Rational.of(2n));
    const comparison = pSquared.compare(twoQSquared);
    if (comparison === 0) {
      throw new RangeError("p^2 = 2q^2 is impossible for nonzero rationals");
    }
    return (comparison > 0 ? pSign : qSign) as -1 | 0 | 1;
  }

  equals(other: Sqrt2): boolean {
    return this.rational.equals(other.rational) && this.root.equals(other.root);
  }

  toNumber(): number {
    return Number(this.rational.numerator) / Number(this.rational.denominator)
      + (Number(this.root.numerator) / Number(this.root.denominator)) * Math.SQRT2;
  }

  toString(): string {
    if (this.root.isZero) {
      return this.rational.toString();
    }
    if (this.rational.isZero) {
      return `(${this.root.toString()})*sqrt2`;
    }
    const sign = this.root.isNegative ? "-" : "+";
    const magnitude = this.root.isNegative ? this.root.negate() : this.root;
    return `${this.rational.toString()} ${sign} (${magnitude.toString()})*sqrt2`;
  }
}
