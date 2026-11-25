import { describe, expect, it } from "vitest";
import { AppError, toAppError } from "@/lib/core/errors";
import { err, ok } from "@/lib/core/result";

describe("Result", () => {
  it("ok carrega o valor", () => {
    const result = ok(42);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data).toBe(42);
  });

  it("err carrega o erro sem valor", () => {
    const error = AppError.notFound("agendamento");
    const result = err(error);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });
});

describe("AppError", () => {
  it("esconde o detalhe técnico na mensagem pública", () => {
    const error = AppError.internal(new Error("stack interna"), "db: timeout");

    expect(error.publicMessage).not.toContain("db: timeout");
    expect(error.publicMessage).not.toContain("stack interna");
    expect(error.message).toContain("db: timeout"); // detalhe fica no log do servidor
  });

  it("expõe código e status coerentes", () => {
    expect(AppError.conflict().code).toBe("CONFLICT");
    expect(AppError.conflict().status).toBe(409);
    expect(AppError.unauthorized().status).toBe(401);
    expect(AppError.forbidden().status).toBe(403);
  });

  it("serializa apenas o envelope público", () => {
    const error = AppError.internal(new Error("segredo"), "detalhe interno");
    expect(error.toPublicJSON()).toEqual({
      code: "INTERNAL_ERROR",
      message: error.publicMessage,
    });
  });
});

describe("toAppError", () => {
  it("preserva AppError", () => {
    const original = AppError.conflict("duplicado");
    expect(toAppError(original)).toBe(original);
  });

  it("converte exceções desconhecidas em erro interno", () => {
    const converted = toAppError(new Error("boom"));
    expect(converted.code).toBe("INTERNAL_ERROR");
    expect(converted.publicMessage).not.toContain("boom");
  });
});
