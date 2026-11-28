import { describe, expect, it, vi } from "vitest";

/**
 * 2ª camada de autorização: a guarda exige sessão e permissão exatamente
 * onde o dado é lido. redirect() do Next lança — o mock também lança para
 * que o fluxo pare no mesmo ponto do runtime.
 */
const mocks = vi.hoisted(() => ({
  readSession: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

vi.mock("@/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/auth/session")>();
  return { ...actual, readSession: mocks.readSession };
});
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import { requirePermission, requireSession } from "@/auth/guards";
import type { SessionPayload } from "@/auth/session";

function session(role: SessionPayload["role"]): SessionPayload {
  return {
    sub: "usr-01",
    name: "Ana Admin",
    email: "ana@flowpulse.dev",
    role,
    unidade: "Barbearia Centro",
    iat: 1,
    exp: 9_999_999_999,
  };
}

describe("requireSession", () => {
  it("redireciona para /login sem sessão", async () => {
    mocks.readSession.mockResolvedValue(null);

    await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/login");
    expect(mocks.redirect).toHaveBeenCalledWith("/login");
  });

  it("retorna o usuário com sessão válida", async () => {
    mocks.readSession.mockResolvedValue(session("admin"));

    const user = await requireSession();
    expect(user.id).toBe("usr-01");
    expect(user.role).toBe("admin");
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});

describe("requirePermission", () => {
  it("redireciona para /acesso-negado quando o papel não tem a permissão", async () => {
    mocks.readSession.mockResolvedValue(session("viewer"));

    // viewer só tem leitura: agenda:write é negado
    await expect(requirePermission("agenda:write")).rejects.toThrow("NEXT_REDIRECT:/acesso-negado");
    expect(mocks.redirect).toHaveBeenCalledWith("/acesso-negado");
  });

  it("deixa passar quando o papel tem a permissão", async () => {
    mocks.readSession.mockResolvedValue(session("operador"));

    const user = await requirePermission("agenda:write");
    expect(user.role).toBe("operador");
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("admin tem todas as permissões", async () => {
    mocks.readSession.mockResolvedValue(session("admin"));

    await expect(requirePermission("config:manage")).resolves.toMatchObject({ role: "admin" });
  });

  it("operador não gere configurações", async () => {
    mocks.readSession.mockResolvedValue(session("operador"));

    await expect(requirePermission("config:manage")).rejects.toThrow("NEXT_REDIRECT:/acesso-negado");
  });
});
