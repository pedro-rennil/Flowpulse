import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { agendamentoRepository } from "@/services/mock/agendamento.repository";
import { MOCK_CONFIG } from "@/services/mock/db";
import { UNIDADE_PADRAO } from "@/services/mock/seed";
import { toRepositoryContext } from "@/services/ports/context";
import type { SessionUser } from "@/auth/types";

const admin: SessionUser = {
  id: "usr-admin",
  name: "Ana Beatriz",
  email: "admin@flowpulse.dev",
  role: "admin",
  unidade: UNIDADE_PADRAO,
};

const ctx = toRepositoryContext(admin);
const outroTenant = {
  userId: "usr-operador",
  role: "operador" as const,
  unidade: "Unidade Exterior",
};

/** Datas distantes do seed (que é relativo a hoje) — isolamento por teste. */
const DATA_A = "2030-01-10";
const DATA_B = "2030-01-11";

beforeEach(() => {
  MOCK_CONFIG.latencyMs = 0;
});

beforeAll(async () => {
  // Fixtures conhecidas: três agendamentos de Camila em DATA_A.
  for (const horario of ["08:00", "09:00", "10:00"]) {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-01",
        servico: "corte",
        data: DATA_A,
        horario,
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );
    if (!created.ok) throw new Error("fixture não criada");
  }
});

describe("agendamentoRepository.list", () => {
  it("filtra por data", async () => {
    const result = await agendamentoRepository.list({ date: DATA_A }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.length).toBeGreaterThan(0);
      expect(result.data.items.every((item) => item.data === DATA_A)).toBe(true);
    }
  });

  it("filtra por status", async () => {
    const result = await agendamentoRepository.list({ date: DATA_A, status: "confirmado" }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.length).toBeGreaterThan(0);
      expect(result.data.items.every((item) => item.status === "confirmado")).toBe(true);
    }
  });

  it("busca por nome ignorando acentos e caixa", async () => {
    const result = await agendamentoRepository.list({ date: DATA_A, q: "camila" }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.length).toBeGreaterThan(0);
      expect(result.data.items.every((item) => item.clienteNome.includes("Camila"))).toBe(true);
    }
  });

  it("pagina os resultados", async () => {
    const result = await agendamentoRepository.list({ date: DATA_A, pageSize: 2, page: 1 }, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items.length).toBe(2);
      expect(result.data.page).toBe(1);
      expect(result.data.total).toBeGreaterThanOrEqual(3);
    }
  });

  it("não devolve registros de outra unidade", async () => {
    const result = await agendamentoRepository.list({}, outroTenant);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.total).toBe(0);
  });
});

describe("agendamentoRepository.create", () => {
  it("cria o agendamento com preço e duração do catálogo", async () => {
    const result = await agendamentoRepository.create(
      {
        clienteId: "cli-02",
        servico: "corte-barba",
        data: DATA_B,
        horario: "08:00",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.precoCentavos).toBe(6500);
      expect(result.data.duracaoMin).toBe(60);
      expect(result.data.clienteNome).toBe("Rafael Lima");
      expect(result.data.unidade).toBe(UNIDADE_PADRAO);
    }
  });

  it("rejeita conflito de horário no mesmo slot", async () => {
    const input = {
      clienteId: "cli-03",
      servico: "corte" as const,
      data: DATA_B,
      horario: "09:30",
      status: "confirmado" as const,
      observacao: null,
    };

    const first = await agendamentoRepository.create(input, ctx);
    expect(first.ok).toBe(true);

    const second = await agendamentoRepository.create(input, ctx);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.code).toBe("CONFLICT");
  });

  it("rejeita cliente inexistente", async () => {
    const result = await agendamentoRepository.create(
      {
        clienteId: "cli-999",
        servico: "corte",
        data: DATA_B,
        horario: "11:30",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("NOT_FOUND");
  });
});

describe("agendamentoRepository.getById", () => {
  it("não revela registro de outra unidade", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-01",
        servico: "barba",
        data: DATA_B,
        horario: "12:30",
        status: "pendente",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const foreign = await agendamentoRepository.getById(created.data.id, outroTenant);
    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("NOT_FOUND");
  });
});

describe("agendamentoRepository.setStatus", () => {
  it("cancela o agendamento liberando o horário", async () => {
    const input = {
      clienteId: "cli-04",
      servico: "escova" as const,
      data: DATA_B,
      horario: "14:00",
      status: "confirmado" as const,
      observacao: null,
    };

    const created = await agendamentoRepository.create(input, ctx);
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const cancelled = await agendamentoRepository.setStatus(created.data.id, "cancelado", ctx);
    expect(cancelled.ok).toBe(true);
    if (cancelled.ok) expect(cancelled.data.status).toBe("cancelado");

    // Slot cancelado pode ser reutilizado (cancelado não ocupa horário).
    const reused = await agendamentoRepository.create(input, ctx);
    expect(reused.ok).toBe(true);
  });
});

describe("agendamentoRepository.update", () => {
  it("atualiza os campos do agendamento", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-05",
        servico: "corte",
        data: DATA_B,
        horario: "15:30",
        status: "pendente",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const updated = await agendamentoRepository.update(
      created.data.id,
      {
        clienteId: "cli-06",
        servico: "tratamento",
        data: DATA_B,
        horario: "16:00",
        status: "confirmado",
        observacao: "Trocou de horário",
      },
      ctx,
    );

    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.servico).toBe("tratamento");
      expect(updated.data.horario).toBe("16:00");
      expect(updated.data.precoCentavos).toBe(5500);
      expect(updated.data.clienteNome).toBe("Fernanda Castro");
    }
  });

  it("impede atualização vinda de outra unidade", async () => {
    const created = await agendamentoRepository.create(
      {
        clienteId: "cli-07",
        servico: "corte",
        data: DATA_B,
        horario: "17:30",
        status: "confirmado",
        observacao: null,
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const foreign = await agendamentoRepository.update(
      created.data.id,
      {
        clienteId: "cli-07",
        servico: "corte",
        data: DATA_B,
        horario: "18:00",
        status: "confirmado",
        observacao: null,
      },
      outroTenant,
    );

    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("NOT_FOUND");
  });
});
