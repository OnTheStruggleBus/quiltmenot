import { describe, expect, it } from "vitest";
import { sha256Hex } from "../src/geometry/sha256.js";
import { canonicalJson, provenanceHash } from "../src/model/canonical.js";

describe("sha256 known-answer vectors", () => {
  it("hashes the empty string", () => {
    expect(sha256Hex("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("hashes a single-block message", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("hashes a multi-block message", () => {
    expect(sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).toBe(
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
    );
  });

  it("hashes a long repeated message spanning many blocks", () => {
    expect(sha256Hex("a".repeat(1000000))).toBe(
      "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0",
    );
  });
});

describe("canonical JSON", () => {
  it("sorts object keys recursively and preserves array order", () => {
    const value = { b: [{ d: 1, c: 2 }], a: "x" };
    expect(canonicalJson(value)).toBe('{"a":"x","b":[{"c":2,"d":1}]}');
  });

  it("rejects non-integer numbers at this boundary", () => {
    expect(() => canonicalJson({ v: 0.1 })).toThrow(TypeError);
  });
});

describe("J05 canonical provenance hash", () => {
  const recordA = {
    schema: "qmn.die/v1",
    id: "diesystem1:55710",
    shape: { parameters: { finishedSquareIn: "4/1" }, seamAllowanceIn: "1/4" },
    yield: { bladeInstances: 2 },
  };

  it("is unchanged by key order, formatting, and equivalent rational spellings", () => {
    const respelled = {
      yield: { bladeInstances: 2 },
      shape: { seamAllowanceIn: "2/8", parameters: { finishedSquareIn: "8/2" } },
      id: "diesystem1:55710",
      schema: "qmn.die/v1",
    };
    expect(provenanceHash(respelled)).toBe(provenanceHash(recordA));
  });

  it("changes when a semantic value changes", () => {
    const revised = {
      ...recordA,
      shape: { ...recordA.shape, featureRecipeVersion: "dogears-ds1-hst-v2-tested" },
    };
    expect(provenanceHash(revised)).not.toBe(provenanceHash(recordA));
  });

  it("does not normalize rational-looking strings outside measurement fields", () => {
    const named = { ...recordA, name: "Block 2/4 sample" };
    const renamed = { ...recordA, name: "Block 1/2 sample" };
    expect(provenanceHash(named)).not.toBe(provenanceHash(renamed));
  });
});
