import { describe, expect, it } from "vitest";
import {
  addDays,
  formatDateLong,
  formatDateShort,
  isDateKey,
  isPastSlot,
  isValidDateKey,
  parseDateKey,
  toDateKey,
} from "@/lib/format/date";

describe("chaves de data", () => {
  it("reconhece o formato AAAA-MM-DD (apenas formato)", () => {
    expect(isDateKey("2026-11-24")).toBe(true);
    expect(isDateKey("24/11/2026")).toBe(false);
  });

  it("converte Date para chave local (sem deslocar dia por fuso)", () => {
    const date = new Date(2026, 0, 1, 23, 30); // 1º de janeiro, 23:30 local
    expect(toDateKey(date)).toBe("2026-01-01");
  });

  it("interpreta a chave ao meio-dia (evita o dia anterior em UTC-)", () => {
    const parsed = parseDateKey("2026-01-01");
    expect(parsed).not.toBeNull();
    expect(parsed?.getDate()).toBe(1);
  });

  it("devolve null para data sem formato válido", () => {
    expect(parseDateKey("sem-data")).toBeNull();
    expect(parseDateKey("2026-13-01")).toBeNull();
  });

  it("valida a existência no calendário (o Date do JS rola 30/02)", () => {
    expect(isValidDateKey("2026-02-28")).toBe(true);
    expect(isValidDateKey("2026-02-30")).toBe(false);
    expect(isValidDateKey("2024-02-29")).toBe(true); // ano bissexto
    expect(isValidDateKey("2026-02-29")).toBe(false);
    expect(isValidDateKey("2026-13-01")).toBe(false);
  });

  it("soma dias cruzando a virada de mês", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("formatação de data", () => {
  it("formata em pt-BR", () => {
    expect(formatDateShort("2026-11-24")).toContain("24");
    expect(formatDateLong("2026-11-24")).toContain("novembro");
  });
});

describe("isPastSlot", () => {
  const now = new Date(2026, 10, 24, 14, 0); // 24/11/2026 14:00

  it("trata datas futuras como não passadas", () => {
    expect(isPastSlot("2026-11-25", "09:00", now)).toBe(false);
  });

  it("trata dias anteriores como passados", () => {
    expect(isPastSlot("2026-11-23", "23:59", now)).toBe(true);
  });

  it("compara o horário no dia corrente", () => {
    expect(isPastSlot("2026-11-24", "13:00", now)).toBe(true);
    expect(isPastSlot("2026-11-24", "15:00", now)).toBe(false);
  });

  it("trata horário inválido como passado (defesa)", () => {
    expect(isPastSlot("2026-11-24", "abc", now)).toBe(true);
  });
});
