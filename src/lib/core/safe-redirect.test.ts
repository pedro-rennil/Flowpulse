import { describe, expect, it } from "vitest";
import { safeInternalPath } from "@/lib/core/safe-redirect";

describe("safeInternalPath", () => {
  it("mantém caminhos internos válidos", () => {
    expect(safeInternalPath("/agenda")).toBe("/agenda");
    expect(safeInternalPath("/agenda?date=2026-11-24&status=confirmado")).toBe(
      "/agenda?date=2026-11-24&status=confirmado",
    );
  });

  it("usa o fallback quando não há valor", () => {
    expect(safeInternalPath(undefined)).toBe("/dashboard");
    expect(safeInternalPath(null)).toBe("/dashboard");
    expect(safeInternalPath("")).toBe("/dashboard");
    expect(safeInternalPath(undefined, "/login")).toBe("/login");
  });

  it("bloqueia open redirect (URL absoluta, protocolo e //)", () => {
    expect(safeInternalPath("https://evil.example")).toBe("/dashboard");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/dashboard");
    expect(safeInternalPath("data:text/html,<script>")).toBe("/dashboard");
    expect(safeInternalPath("//evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/\\evil.example")).toBe("/dashboard");
  });

  it("rejeita caminhos com caracteres perigosos ou tamanho excessivo", () => {
    expect(safeInternalPath("/agenda:javascript")).toBe("/dashboard");
    expect(safeInternalPath("/agenda\\evil")).toBe("/dashboard");
    expect(safeInternalPath(`/${"a".repeat(300)}`)).toBe("/dashboard");
  });

  it("usa o primeiro valor quando o parâmetro chega como lista", () => {
    expect(safeInternalPath(["/clientes", "/configuracoes"])).toBe("/clientes");
  });
});
