import { sha256Hex } from "../geometry/sha256.js";

export function sha256HexSync(message: string): string {
  return sha256Hex(message);
}

export async function sha256HexNative(message: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle === undefined) {
    return sha256Hex(message);
  }
  const digest = await subtle.digest("SHA-256", new TextEncoder().encode(message));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
