import { Rational } from "../geometry/rational.js";

export type LengthUnit = "in" | "yd" | "mm" | "cm" | "m";

const TO_INCHES: Record<LengthUnit, Rational> = {
  in: Rational.parse("1/1"),
  yd: Rational.parse("36/1"),
  mm: Rational.parse("5/127"),
  cm: Rational.parse("50/127"),
  m: Rational.parse("5000/127"),
};

export function toInches(value: Rational, unit: LengthUnit): Rational {
  return value.mul(TO_INCHES[unit]);
}

export function fromInches(inches: Rational, unit: LengthUnit): Rational {
  return inches.div(TO_INCHES[unit]);
}

export function convert(value: Rational, from: LengthUnit, to: LengthUnit): Rational {
  return fromInches(toInches(value, from), to);
}

function parseDecimal(text: string): Rational {
  const match = /^([0-9]+)\.([0-9]+)$/.exec(text);
  if (match === null) {
    throw new SyntaxError(`invalid decimal: ${JSON.stringify(text)}`);
  }
  const digits = match[1] + match[2];
  const denominator = 10n ** BigInt(match[2].length);
  return Rational.of(BigInt(digits), denominator);
}

const INPUT_PATTERN = /^([0-9]+(?:\.[0-9]+)?|[0-9]+\/[0-9]+|[0-9]+ [0-9]+\/[0-9]+) (in|yd|mm|cm|m)$/;

export function parseScalar(amount: string): Rational {
  if (amount.includes(" ")) {
    const [whole, fraction] = amount.split(" ");
    return Rational.of(BigInt(whole)).add(Rational.parse(fraction));
  }
  if (amount.includes("/")) {
    return Rational.parse(amount);
  }
  if (amount.includes(".")) {
    return parseDecimal(amount);
  }
  if (/^[0-9]+$/.test(amount)) {
    return Rational.of(BigInt(amount));
  }
  throw new SyntaxError(`invalid numeric value: ${JSON.stringify(amount)}`);
}

export function parseMeasurementInput(text: string): { value: Rational; unit: LengthUnit } {
  const match = INPUT_PATTERN.exec(text);
  if (match === null) {
    throw new SyntaxError(
      `invalid measurement input: ${JSON.stringify(text)}; use forms like "4 7/8 in", "39/8 in", or "123.825 mm"`,
    );
  }
  return { value: parseScalar(match[1]), unit: match[2] as LengthUnit };
}

export interface MeasurementDisplay {
  imperial: string;
  metric: string;
  approximate: boolean;
}

function formatMixedInches(inches: Rational): { text: string; approximate: boolean } {
  const denominator = inches.denominator;
  const powerOfTwo = denominator > 0n && (denominator & (denominator - 1n)) === 0n;
  if (powerOfTwo && denominator <= 64n) {
    const whole = inches.numerator / denominator;
    const remainder = inches.numerator % denominator;
    if (remainder === 0n) {
      return { text: `${whole} in`, approximate: false };
    }
    return { text: `${whole} ${remainder}/${denominator} in`, approximate: false };
  }
  const scaled = inches.mul(Rational.of(64n));
  let units = scaled.numerator / scaled.denominator;
  const remainder = scaled.numerator % scaled.denominator;
  if (remainder * 2n >= scaled.denominator) {
    units += 1n;
  }
  const whole = units / 64n;
  const part = units % 64n;
  const text = part === 0n ? `${whole} in` : `${whole} ${part}/64 in`;
  return { text: `≈ ${text}`, approximate: true };
}

function formatMillimeters(inches: Rational): { text: string; approximate: boolean } {
  const mm = inches.mul(Rational.parse("127/5"));
  const fits = 1000n % mm.denominator === 0n;
  if (fits) {
    const multiplier = 1000n / mm.denominator;
    const scaled = mm.numerator * multiplier;
    const whole = scaled / 1000n;
    const fraction = (scaled % 1000n).toString().padStart(3, "0").replace(/0+$/, "");
    return {
      text: fraction.length === 0 ? `${whole} mm` : `${whole}.${fraction} mm`,
      approximate: false,
    };
  }
  const scaledValue = mm.mul(Rational.of(1000n));
  let units = scaledValue.numerator / scaledValue.denominator;
  const rem = scaledValue.numerator % scaledValue.denominator;
  if (rem * 2n >= scaledValue.denominator) {
    units += 1n;
  }
  const whole = units / 1000n;
  const fraction = (units % 1000n).toString().padStart(3, "0").replace(/0+$/, "");
  const text = fraction.length === 0 ? `${whole} mm` : `${whole}.${fraction} mm`;
  return { text: `≈ ${text}`, approximate: true };
}

export function displayMeasurement(canonicalIn: Rational): MeasurementDisplay {
  const imperial = formatMixedInches(canonicalIn);
  const metric = formatMillimeters(canonicalIn);
  return {
    imperial: imperial.text,
    metric: metric.text,
    approximate: imperial.approximate || metric.approximate,
  };
}
