import crypto from "crypto";

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

// Store only the hash in DB so leaked DB ≠ usable link
export function sha256(input) {
  return crypto.createHash("sha256").update(input).digest("hex");
}
