import { describe, expect, it } from "vitest";
import { queryInt, queryString } from "@/lib/core/query";

describe("queryString", () => {
  it("lê o primeiro valor de parâmetros repetidos", () => {
    expect(queryString("camila")).toBe("camila");
    expect(queryString(["camila", "joao"])).toBe("camila");
  });

  it("descarta valores vazios ou não-textuais", () => {
    expect(queryString(undefined)).toBeUndefined();
    expect(queryString("   ")).toBeUndefined();
  });

  it("aplica trim e limite de tamanho", () => {
    expect(queryString("  agenda  ")).toBe("agenda");
    expect(queryString("a".repeat(50), 10)).toBe("aaaaaaaaaa");
  });
});

describe("queryInt", () => {
  const options = { min: 1, max: 10, fallback: 1 };

  it("interpreta números", () => {
    expect(queryInt("3", options)).toBe(3);
  });

  it("usa o fallback para entrada inválida", () => {
    expect(queryInt("abc", options)).toBe(options.fallback);
    expect(queryInt(undefined, options)).toBe(options.fallback);
  });

  it("limita ao intervalo permitido", () => {
    expect(queryInt("0", options)).toBe(1);
    expect(queryInt("99", options)).toBe(10);
  });
});
