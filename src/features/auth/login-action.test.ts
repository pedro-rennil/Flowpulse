import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Rate limit do login é por CONTA (e-mail normalizado), não por IP global:
 * uma conta bloqueada não pode afetar as demais, e a trava precisa valer
 * mesmo quando a senha da sexta tentativa está correta.
 */
const mocks = vi.hoisted(() => ({
  findByEmail: vi.fn(),
  createSession: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/services/registry", () => ({
  getAuthRepository: () => ({ findByEmail: mocks.findByEmail, findById: vi.fn() }),
}));
vi.mock("@/auth/session", () => ({ createSession: mocks.createSession }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/core/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

import { hashPassword } from "@/auth/passwords";
import { loginAction } from "@/features/auth/login-action";

const PASSWORD_HASH = hashPassword("senha-certa-123");

/** Usuário por e-mail: cada teste usa conta própria para não dividir a cota. */
function makeUser(email: string, id = "usr-01") {
  return {
    id,
    nome: "Ana Admin",
    email,
    role: "admin" as const,
    unidade: "Barbearia Centro",
    passwordHash: PASSWORD_HASH,
  };
}

function form(email: string, password: string): FormData {
  const fd = new FormData();
  fd.set("email", email);
  fd.set("password", password);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  // Por padrão nenhuma conta existe; cada teste registra a sua.
  mocks.findByEmail.mockResolvedValue(null);
});

describe("loginAction — rate limit", () => {
  it("bloqueia a 6ª tentativa mesmo com a senha correta", async () => {
    const email = "limite@flowpulse.dev";
    mocks.findByEmail.mockResolvedValue(makeUser(email));

    for (let attempt = 1; attempt <= 5; attempt++) {
      const state = await loginAction({}, form(email, "senha-errada-xyz"));
      expect(state.formError).toMatch(/incorretos/);
    }

    const blocked = await loginAction({}, form(email, "senha-certa-123"));

    expect(blocked.formError).toMatch(/Muitas tentativas/);
    expect(mocks.createSession).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("o bloqueio de uma conta não afeta as demais", async () => {
    const blockedEmail = "conta-bloqueada@flowpulse.dev";
    const otherEmail = "outra-conta@flowpulse.dev";
    mocks.findByEmail.mockImplementation((email: string) =>
      Promise.resolve(email === blockedEmail ? makeUser(email, "usr-01") : makeUser(email, "usr-02")),
    );

    // Esgota a cota da conta A
    for (let attempt = 1; attempt <= 5; attempt++) {
      await loginAction({}, form(blockedEmail, "senha-errada-xyz"));
    }
    const blocked = await loginAction({}, form(blockedEmail, "senha-certa-123"));
    expect(blocked.formError).toMatch(/Muitas tentativas/);

    // Outra conta segue logando normalmente na mesma janela
    await loginAction({}, form(otherEmail, "senha-certa-123"));

    expect(mocks.createSession).toHaveBeenCalledTimes(1);
    expect(mocks.createSession).toHaveBeenCalledWith(
      expect.objectContaining({ id: "usr-02", role: "admin" }),
    );
    expect(mocks.redirect).toHaveBeenCalledTimes(1);
  });
});

describe("loginAction — autenticação", () => {
  it("rejeita senha incorreta com mensagem genérica", async () => {
    const email = "senha-errada@flowpulse.dev";
    mocks.findByEmail.mockResolvedValue(makeUser(email));

    const state = await loginAction({}, form(email, "senha-errada-xyz"));

    expect(state.formError).toBe("E-mail ou senha incorretos.");
    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it("rejeita e-mail inexistente com a mesma mensagem (não vaza a conta)", async () => {
    const state = await loginAction({}, form("ninguem@flowpulse.dev", "qualquer-senha-8"));

    expect(state.formError).toBe("E-mail ou senha incorretos.");
    expect(mocks.createSession).not.toHaveBeenCalled();
  });

  it("cria sessão e redireciona com credenciais válidas", async () => {
    const email = "login-valido@flowpulse.dev";
    mocks.findByEmail.mockResolvedValue(makeUser(email));

    // redirect() mockado encerra a action (retorna undefined, como no runtime)
    const state = await loginAction({}, form(email, "senha-certa-123"));

    expect(state).toBeUndefined();
    expect(mocks.createSession).toHaveBeenCalledWith(
      expect.objectContaining({ id: "usr-01", email, role: "admin" }),
    );
    expect(mocks.redirect).toHaveBeenCalledTimes(1);
  });
});
