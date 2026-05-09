/* global BigInt */

// ─── Diffie-Hellman Key Exchange ─────────────────────────────────────────────

export const DH_PRIME     = 199;
export const DH_GENERATOR = 127;

// Modular exponentiation: base^exp mod mod
// Uses BigInt to safely handle large exponents without overflow
export function modPow(base, exp, mod) {
  return Number(BigInt(base) ** BigInt(exp) % BigInt(mod));
}

// Compute public value: g^privateKey mod p
export function computePublicValue(privateKey) {
  return modPow(DH_GENERATOR, privateKey, DH_PRIME);
}

// Compute shared secret: otherPublicValue^privateKey mod p
export function computeSharedSecret(otherPublicValue, privateKey) {
  return modPow(otherPublicValue, privateKey, DH_PRIME);
}


// ─── Shared Key → AES-128 Key Transformation ─────────────────────────────────

export function deriveAESKey(sharedKey) {
  const digits = String(sharedKey).split("");
  const n = digits.length;

  let pattern;
  if (n === 1)      pattern = digits[0] + "C";
  else if (n === 2) pattern = digits.join("") + "DD";
  else              pattern = digits.join("") + "F";

  // Build hex string by converting each pattern character to its ASCII hex value
  let hexStr = "";
  while (hexStr.length < 32) {
    for (const char of pattern) {
      hexStr += char.charCodeAt(0).toString(16).padStart(2, "0");
    }
  }
  hexStr = hexStr.slice(0, 32); // truncate to exactly 16 bytes (32 hex chars)

  const keyBytes = [];
  for (let i = 0; i < 32; i += 2)
    keyBytes.push(parseInt(hexStr.slice(i, i + 2), 16));

  return { keyBytes, hexStr };
}


// ─── Message Chunking ─────────────────────────────────────────────────────────

// Split message into 16-character blocks, padding the last block with '@'
export function chunkMessage(message) {
  const chunks = [];
  for (let i = 0; i < message.length; i += 16)
    chunks.push(message.slice(i, i + 16));

  if (chunks.length === 0) chunks.push("");

  // Pad last chunk with '@' (ASCII 0x40 = 01000000) to reach 16 chars
  while (chunks[chunks.length - 1].length < 16)
    chunks[chunks.length - 1] += "@";

  return chunks;
}


// ─── Helpers ─────────────────────────────────────────────────────────────────

// Format a byte array as spaced uppercase hex: [84, 104] → "54 68"
export function bytesToHex(bytes) {
  return bytes.map(b => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
}

// Convert a string chunk to an array of byte values
export function stringToBytes(str) {
  return str.split("").map(c => c.charCodeAt(0));
}

// Convert a byte array back to a string
export function bytesToString(bytes) {
  return bytes.map(b => String.fromCharCode(b)).join("");
}
