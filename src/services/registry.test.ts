import { afterEach, describe, expect, it, vi } from "vitest";
import { getAuthRepository } from "@/services/registry";

describe("getAuthRepository", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("blocks the mock authentication adapter in production", () => {
    vi.stubEnv("NODE_ENV", "production");

    expect(() => getAuthRepository()).toThrow(
      "O repositório de autenticação mock não pode ser usado em produção.",
    );
  });
});
