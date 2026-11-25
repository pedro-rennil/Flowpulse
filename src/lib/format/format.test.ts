import { describe, expect, it } from "vitest";
import { formatPhone, normalizePhone, onlyDigits } from "@/lib/format/phone";
import { normalizeSearch } from "@/lib/format/search";
import { formatCurrency, formatDuration } from "@/lib/format/currency";

describe("telefone", () => {
  it("mantém apenas dígitos", () => {
    expect(onlyDigits("(11) 98765-4321")).toBe("11987654321");
  });

  it("normaliza formatos comuns", () => {
    expect(normalizePhone("(11) 98765-4321")).toBe("11987654321");
    expect(normalizePhone("11 98765 4321")).toBe("11987654321");
    expect(normalizePhone("(11) 3456-7890")).toBe("1134567890");
  });

  it("rejeita números curtos ou longos demais", () => {
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("119876543210")).toBeNull();
  });

  it("formata para exibição", () => {
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
    expect(formatPhone("1134567890")).toBe("(11) 3456-7890");
  });
});

describe("busca", () => {
  it("ignora caixa, acentos e espaços extras", () => {
    expect(normalizeSearch("  Camila   Souza ")).toBe("camila souza");
    expect(normalizeSearch("Vinícius")).toBe("vinicius");
    expect(normalizeSearch("João Café")).toBe("joao cafe");
  });
});

describe("moeda e duração", () => {
  it("formata centavos como BRL", () => {
    expect(formatCurrency(4500)).toContain("45,00");
    expect(formatCurrency(0)).toContain("0,00");
  });

  it("formata duração em minutos ou horas", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(60)).toBe("1h");
    expect(formatDuration(90)).toBe("1h30");
  });
});
