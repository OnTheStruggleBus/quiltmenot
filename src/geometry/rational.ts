const RATIONAL_PATTERN = /^-?(0|[1-9][0-9]{0,17})\/[1-9][0-9]{0,17}$/;
const POSITIVE_RATIONAL_PATTERN = /^[1-9][0-9]{0,17}\/[1-9][0-9]{0,17}$/;

function assertBigInt(value: unknown, name: string): asserts value is bigint {
  if (typeof value !== "bigint") {
    throw new TypeError(`${name} must be a bigint, got ${typeof value}`);
  }
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    [x, y] = [y, x % y];
  }
  return x;
}

export class Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;

  private constructor(numerator: bigint, denominator: bigint) {
    assertBigInt(numerator, "numerator");
    assertBigInt(denominator, "denominator");
    if (denominator === 0n) {
      throw new RangeError("denominator must not be zero");
    }
    let n = numerator;
    let d = denominator;
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d);
    this.numerator = n / g;
    this.denominator = d / g;
  }

  static of(numerator: bigint, denominator = 1n): Rational {
    return new Rational(numerator, denominator);
  }

  static parse(text: string): Rational {
    const match = RATIONAL_PATTERN.exec(text);
    if (match === null) {
      throw new SyntaxError(`invalid rational string: ${JSON.stringify(text)}`);
    }
    const [num, den] = text.split("/");
    return new Rational(BigInt(num), BigInt(den));
  }

  static parsePositive(text: string): Rational {
    if (POSITIVE_RATIONAL_PATTERN.exec(text) === null) {
      throw new RangeError(`not a positive rational string: ${JSON.stringify(text)}`);
    }
    return Rational.parse(text);
  }

  get isZero(): boolean {
    return this.numerator === 0n;
  }

  get isNegative(): boolean {
    return this.numerator < 0n;
  }

  add(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator,
    );
  }

  sub(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator,
    );
  }

  mul(other: Rational): Rational {
    return new Rational(
      this.numerator * other.numerator,
      this.denominator * other.denominator,
    );
  }

  div(other: Rational): Rational {
    if (other.isZero) {
      throw new RangeError("division by zero");
    }
    return new Rational(
      this.numerator * other.denominator,
      this.denominator * other.numerator,
    );
  }

  negate(): Rational {
    return new Rational(-this.numerator, this.denominator);
  }

  compare(other: Rational): -1 | 0 | 1 {
    const left = this.numerator * other.denominator;
    const right = other.numerator * this.denominator;
    return left < right ? -1 : left > right ? 1 : 0;
  }

  equals(other: Rational): boolean {
    return this.numerator === other.numerator && this.denominator === other.denominator;
  }

  toString(): string {
    return `${this.numerator}/${this.denominator}`;
  }

  toJSON(): string {
    return this.toString();
  }
}
