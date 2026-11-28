import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Regra de negócio da action: agendamento ATIVO (pendente/confirmado) não
 * pode ficar em horário passado; status de histórico (concluído/cancelado)
 * pode — senão ninguém conseguiria registrar o que já aconteceu.
 */
const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  redirect: vi.fn(),
  repoCreate: vi.fn(),
  repoUpdate: vi.fn(),
}));

vi.mock("@/auth/guards", () => ({ requirePermission: mocks.requirePermission }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/services/registry", () => ({
  getAgendamentoRepository: () => ({ create: mocks.repoCreate, update: mocks.repoUpdate }),
}));
vi.mock("@/lib/core/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

import { saveAgendamentoAction } from "@/features/agenda/actions";

const user = {
  id: "usr-01",
  name: "Ana Admin",
  email: "ana@flowpulse.dev",
  role: "admin" as const,
  unidade: "Barbearia Centro",
};

function form(data: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(data)) fd.set(key, value);
  return fd;
}

function payload(overrides: Record<string, string>): Record<string, string> {
  return {
    clienteId: "cli-01",
    servico: "corte",
    data: "2099-01-01",
    horario: "10:00",
    status: "confirmado",
    observacao: "",
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requirePermission.mockResolvedValue(user);
  mocks.repoCreate.mockImplementation((input: { data: string }) =>
    Promise.resolve({ ok: true, data: { id: "ag-01", data: input.data } }),
  );
  mocks.repoUpdate.mockImplementation((id: string, input: { data: string }) =>
    Promise.resolve({ ok: true, data: { id, data: input.data } }),
  );
});

describe("saveAgendamentoAction — horário passado", () => {
  it("bloqueia status pendente no passado", async () => {
    const state = await saveAgendamentoAction({}, form(payload({ data: "2000-01-01", status: "pendente" })));

    expect(state.fieldErrors?.horario).toMatch(/já passou/);
    expect(mocks.repoCreate).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("bloqueia status confirmado no passado", async () => {
    const state = await saveAgendamentoAction({}, form(payload({ data: "2000-01-01", status: "confirmado" })));

    expect(state.fieldErrors?.horario).toMatch(/já passou/);
    expect(mocks.repoCreate).not.toHaveBeenCalled();
  });

  it("permite status concluído no passado (é registro de histórico)", async () => {
    await saveAgendamentoAction({}, form(payload({ data: "2000-01-01", status: "concluido" })));

    expect(mocks.repoCreate).toHaveBeenCalledTimes(1);
    expect(mocks.redirect).toHaveBeenCalledWith("/agenda?date=2000-01-01");
  });

  it("permite status cancelado no passado", async () => {
    await saveAgendamentoAction({}, form(payload({ data: "2000-01-01", status: "cancelado" })));

    expect(mocks.repoCreate).toHaveBeenCalledTimes(1);
  });

  it("permite status ativo no futuro", async () => {
    await saveAgendamentoAction({}, form(payload({ data: "2099-01-01", status: "pendente" })));

    expect(mocks.repoCreate).toHaveBeenCalledTimes(1);
  });

  it("aplica a mesma regra na edição (campo id presente)", async () => {
    const state = await saveAgendamentoAction(
      {},
      form(payload({ id: "ag-01", data: "2000-01-01", status: "confirmado" })),
    );

    expect(state.fieldErrors?.horario).toMatch(/já passou/);
    expect(mocks.repoUpdate).not.toHaveBeenCalled();
  });
});
