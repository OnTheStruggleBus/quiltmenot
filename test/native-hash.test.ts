import { describe, expect, it } from "vitest";
import { sha256HexSync, sha256HexNative } from "../src/model/hash.js";
import { provenanceHash, provenanceHashNative } from "../src/model/canonical.js";

describe("native platform hashing", () => {
  it("prefers SubtleCrypto and agrees with the pure-TypeScript fallback", async () => {
    for (const message of ["", "abc", "quiltmenot".repeat(5000)]) {
      expect(await sha256HexNative(message)).toBe(sha256HexSync(message));
    }
  });

  it("produces identical provenance hashes through both paths", async () => {
    const record = { shape: { parameters: { finishedSquareIn: "8/2" } }, id: "diesystem1:55710" };
    expect(await provenanceHashNative(record)).toBe(provenanceHash(record));
  });
});
