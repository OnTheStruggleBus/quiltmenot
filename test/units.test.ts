import { describe, expect, it } from "vitest";
import { Rational } from "../src/geometry/rational.js";
import {
  convert,
  displayMeasurement,
  parseMeasurementInput,
  toInches,
} from "../src/model/units.js";

describe("N01 exact conversion round-trips", () => {
  it("converts the documented values exactly", () => {
    expect(convert(Rational.parse("1/4"), "in", "mm").toString()).toBe("127/20");
    expect(convert(Rational.parse("5/2"), "in", "mm").toString()).toBe("127/2");
    expect(convert(Rational.parse("39/8"), "in", "mm").toString()).toBe("4953/40");
    expect(convert(Rational.parse("1/1"), "yd", "m").toString()).toBe("1143/1250");
  });

  it("round-trips exact rationals through both unit systems", () => {
    for (const original of ["1/4", "5/2", "39/8", "17/64"]) {
      const value = Rational.parse(original);
      expect(convert(convert(value, "in", "mm"), "mm", "in").equals(value)).toBe(true);
    }
  });

  it("parses mixed fractions, rationals, and decimals exactly", () => {
    expect(parseMeasurementInput("4 7/8 in").value.toString()).toBe("39/8");
    expect(parseMeasurementInput("39/8 in").value.toString()).toBe("39/8");
    expect(parseMeasurementInput("123.825 mm").value.toString()).toBe("4953/40");
    expect(toInches(parseMeasurementInput("123.825 mm").value, "mm").toString()).toBe("39/8");
  });

  it("rejects ambiguous and locale-confused input", () => {
    expect(() => parseMeasurementInput("6,35 mm")).toThrow(SyntaxError);
    expect(() => parseMeasurementInput("4.7/8 in")).toThrow(SyntaxError);
    expect(() => parseMeasurementInput("123.825")).toThrow(SyntaxError);
  });

  it("formats exact displays without approximation marks", () => {
    const display = displayMeasurement(Rational.parse("39/8"));
    expect(display.imperial).toBe("4 7/8 in");
    expect(display.metric).toBe("123.825 mm");
    expect(display.approximate).toBe(false);
  });

  it("marks rounded displays with the approximation sign", () => {
    const display = displayMeasurement(Rational.parse("27/14"));
    expect(display.approximate).toBe(true);
    expect(display.imperial.startsWith("≈")).toBe(true);
    expect(display.metric.startsWith("≈")).toBe(true);
  });
});
