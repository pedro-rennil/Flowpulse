import { describe, expect, it } from "vitest";
import {
  dateKeySchema,
  emailSchema,
  telefoneSchema,
  texto,
  timeSchema,
} from "@/lib/validation/schemas";

describe("dateKeySchema", () => {
  it("aceita AAAA-MM-DD válido", () => {
    expect(dateKeySchema.safeParse("2026-11-24").success).toBe(true);
  });

  it("rejeita formatos inválidos", () => {
    expect(dateKeySchema.safeParse("24/11/2026").success).toBe(false);
    expect(dateKeySchema.safeParse("2026-02-30").success).toBe(false);
  });
});

describe("timeSchema", () => {
  it("aceita HH:MM", () => {
    expect(timeSchema.safeParse("09:00").success).toBe(true);
    expect(timeSchema.safeParse("23:59").success).toBe(true);
  });

  it("rejeita horas e minutos inválidos", () => {
    expect(timeSchema.safeParse("24:00").success).toBe(false);
    expect(timeSchema.safeParse("09:60").success).toBe(false);
    expect(timeSchema.safeParse("9:00").success).toBe(false);
  });
});

describe("telefoneSchema", () => {
  it("normaliza para apenas dígitos", () => {
    const parsed = telefoneSchema.safeParse("(11) 98765-4321");
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).toBe("11987654321");
  });

  it("rejeita telefone inválido", () => {
    expect(telefoneSchema.safeParse("123").success).toBe(false);
  });
});

describe("emailSchema", () => {
  it("aceita e-mail válido ou vazio (opcional)", () => {
    expect(emailSchema.safeParse("cliente@exemplo.com").success).toBe(true);
    expect(emailSchema.safeParse("").success).toBe(true);
  });

  it("rejeita e-mail malformado", () => {
    expect(emailSchema.safeParse("cliente@").success).toBe(false);
  });
});

describe("texto", () => {
  it("aplica trim e limites de tamanho", () => {
    const schema = texto(3, 10);
    expect(schema.safeParse("  abc  ").success).toBe(true);
    expect(schema.safeParse("ab").success).toBe(false);
    expect(schema.safeParse("a".repeat(11)).success).toBe(false);
  });
});
