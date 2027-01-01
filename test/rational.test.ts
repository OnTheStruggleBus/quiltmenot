import { describe, expect, it } from "vitest";
import { Rational } from "../src/geometry/rational.js";

describe("R01 rational normalization", () => {
  it("normalizes 2/4 to 1/2", () => {
    expect(Rational.of(2n, 4n).toString()).toBe("1/2");
  });

  it("represents zero canonically as 0/1", () => {
    expect(Rational.of(0n).toString()).toBe("0/1");
    expect(Rational.of(0n, 12n).toString()).toBe("0/1");
  });

  it("carries the sign on the numerator regardless of input signs", () => {
    expect(Rational.of(-1n, 2n).toString()).toBe("-1/2");
    expect(Rational.of(1n, -2n).toString()).toBe("-1/2");
    expect(Rational.of(-1n, -2n).toString()).toBe("1/2");
    expect(Rational.of(-2n, 4n).toString()).toBe("-1/2");
  });

  it("supports arithmetic on negative values", () => {
    const sum = Rational.parse("-1/2").add(Rational.parse("1/2"));
    expect(sum.toString()).toBe("0/1");
    expect(sum.isZero).toBe(true);
    expect(Rational.parse("1/4").sub(Rational.parse("1/2")).toString()).toBe("-1/4");
    expect(Rational.parse("-1/2").negate().toString()).toBe("1/2");
  });

  it("rejects a zero denominator", () => {
    expect(() => Rational.of(1n, 0n)).toThrow(RangeError);
    expect(() => Rational.parse("1/0")).toThrow();
  });

  it("rejects numerators and denominators beyond 18 digits at the parse boundary", () => {
    expect(() => Rational.parse("1000000000000000000/1")).toThrow(SyntaxError);
    expect(() => Rational.parse("1/1000000000000000000")).toThrow(SyntaxError);
    expect(() => Rational.parsePositive("100000000000000000000/1")).toThrow(RangeError);
    expect(Rational.parse("999999999999999999/999999999999999999").toString()).toBe("1/1");
  });

  it("rejects unsafe numeric inputs that are not bigints", () => {
    expect(() => Rational.of(0.5 as unknown as bigint, 1n)).toThrow(TypeError);
    expect(() => Rational.of(2 ** 53 + 1 as unknown as bigint)).toThrow(TypeError);
    expect(() => Rational.of("1" as unknown as bigint, 1n)).toThrow(TypeError);
    expect(() => Rational.of(1n, null as unknown as bigint)).toThrow(TypeError);
  });

  it("rejects strings outside the serialized rational grammar", () => {
    expect(() => Rational.parse("1.5/2")).toThrow();
    expect(() => Rational.parse("01/2")).toThrow();
    expect(() => Rational.parse("1")).toThrow();
    expect(() => Rational.parse("1/")).toThrow();
    expect(() => Rational.parse("a/b")).toThrow();
  });

  it("parses and serializes the exact string form", () => {
    expect(Rational.parse("1/4").toString()).toBe("1/4");
    expect(Rational.parse("-9/2").toString()).toBe("-9/2");
    expect(Rational.parse("0/1").isZero).toBe(true);
  });

  it("rejects zero and negatives in the positive parser", () => {
    expect(Rational.parsePositive("1/4").toString()).toBe("1/4");
    expect(() => Rational.parsePositive("0/1")).toThrow(RangeError);
    expect(() => Rational.parsePositive("-1/4")).toThrow(RangeError);
    expect(() => Rational.parsePositive("0/5")).toThrow(RangeError);
  });

  it("computes exact arithmetic", () => {
    expect(Rational.parse("1/4").add(Rational.parse("1/4")).toString()).toBe("1/2");
    expect(Rational.parse("2/3").mul(Rational.parse("3/4")).toString()).toBe("1/2");
    expect(Rational.parse("1/2").div(Rational.parse("1/4")).toString()).toBe("2/1");
    expect(() => Rational.parse("1/2").div(Rational.of(0n))).toThrow(RangeError);
  });

  it("compares across non-normalized spellings", () => {
    expect(Rational.of(2n, 4n).compare(Rational.of(1n, 2n))).toBe(0);
    expect(Rational.of(1n, 3n).compare(Rational.of(1n, 2n))).toBe(-1);
    expect(Rational.of(2n, 3n).compare(Rational.of(1n, 2n))).toBe(1);
    expect(Rational.of(2n, 4n).equals(Rational.parse("1/2"))).toBe(true);
  });
});
