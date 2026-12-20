import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

/** Stored as "salt:hash", both hex. */
export function hashPassword(plain: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(plain, salt, 64).toString("hex");
}

export function checkPassword(plain: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const want = Buffer.from(hash, "hex");
  const got = scryptSync(plain, salt, want.length);
  return want.length === got.length && timingSafeEqual(want, got);
}
