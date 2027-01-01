import { Rational } from "../geometry/rational.js";
import { sha256Hex } from "../geometry/sha256.js";
import { sha256HexNative } from "./hash.js";

export function canonicalJson(value: unknown): string {
  if (value === null) {
    return "null";
  }
  switch (typeof value) {
    case "boolean":
      return value ? "true" : "false";
    case "number": {
      if (!Number.isInteger(value)) {
        throw new TypeError("canonical JSON at this boundary supports integers only");
      }
      return String(value);
    }
    case "string":
      return JSON.stringify(value);
    case "object": {
      if (Array.isArray(value)) {
        return `[${value.map(canonicalJson).join(",")}]`;
      }
      const entries = Object.keys(value)
        .sort()
        .map((key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`);
      return `{${entries.join(",")}}`;
    }
    default:
      throw new TypeError(`canonical JSON cannot represent ${typeof value}`);
  }
}

function isMeasurementKey(key: string | undefined): boolean {
  return key === "parameters" || (key !== undefined && key.endsWith("In"));
}

export function normalizeRationals(value: unknown, parentKey?: string): unknown {
  if (typeof value === "string") {
    if (!isMeasurementKey(parentKey)) {
      return value;
    }
    try {
      return Rational.parse(value).toString();
    } catch {
      return value;
    }
  }
  if (Array.isArray(value)) {
    return value.map((entry) => normalizeRationals(entry, parentKey));
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, normalizeRationals(entry, key)]),
    );
  }
  return value;
}

export function provenanceHash(value: unknown): string {
  return sha256Hex(canonicalJson(normalizeRationals(value)));
}

export async function provenanceHashNative(value: unknown): Promise<string> {
  return sha256HexNative(canonicalJson(normalizeRationals(value)));
}
