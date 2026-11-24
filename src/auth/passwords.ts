import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hash de senha com scrypt (nativo do Node) — substituível por bcrypt/argon2
 * trocando apenas este módulo (o contrato hash/verify é o mesmo).
 * Formato armazenado: scrypt$<salt-hex>$<hash-hex>
 */
const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [algorithm, salt, expectedHex] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, "hex");
  if (expected.length !== SCRYPT_KEY_LENGTH) return false;

  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  // timingSafeEqual exige comprimentos iguais (já verificado acima).
  return timingSafeEqual(derived, expected);
}
