import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/auth/passwords";

describe("hashPassword", () => {
  it("não guarda a senha em texto puro", () => {
    const stored = hashPassword("senha-secreta");
    expect(stored).not.toContain("senha-secreta");
    expect(stored.startsWith("scrypt$")).toBe(true);
  });

  it("gera hash diferente a cada chamada (salt aleatório)", () => {
    expect(hashPassword("senha-secreta")).not.toBe(hashPassword("senha-secreta"));
  });
});

describe("verifyPassword", () => {
  it("aceita a senha correta", () => {
    const stored = hashPassword("senha-secreta");
    expect(verifyPassword("senha-secreta", stored)).toBe(true);
  });

  it("rejeita senha incorreta", () => {
    const stored = hashPassword("senha-secreta");
    expect(verifyPassword("outra-senha", stored)).toBe(false);
  });

  it("rejeita hashes malformados sem lançar", () => {
    expect(verifyPassword("senha", "")).toBe(false);
    expect(verifyPassword("senha", "bcrypt$abc$def")).toBe(false);
    expect(verifyPassword("senha", "scrypt$abc")).toBe(false);
    expect(verifyPassword("senha", "scrypt$abc$00")).toBe(false);
  });
});
