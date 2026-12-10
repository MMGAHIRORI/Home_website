/**
 * SHA-256 for the browser-side duplicate check. Works in modern browsers and
 * in Node (the upload route computes its own hash with node:crypto).
 */
export async function sha256Hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
